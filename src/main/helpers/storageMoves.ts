export type MoveDirection = 'to' | 'from';
export type StorageMove = { direction: MoveDirection; casketID: string; itemID: string };
/** [1, casketID] when Steam moved the item, [0, reason] otherwise. */
export type MoveResult = [1, string] | [0, string];

type NotificationTypes = {
  CasketAdded: number;
  CasketRemoved: number;
  CasketTooFull: number;
  CasketInvFull: number;
};
type SentMove = StorageMove & {
  inventory: any;
  wasLoaded: boolean;
};

const MOVE_TIMEOUT = 8000;
const VERIFY_TIMEOUT = 10000;
const POLL_INTERVAL = 100;
// Steam's notification can arrive slightly before the item itself is updated.
const ITEM_UPDATE_GRACE = 1500;

function findItem(inventory: any, itemID: string) {
  return (inventory || []).find((item: any) => String(item?.id) === itemID);
}

/**
 * Moves items in and out of Storage Units and confirms every single item.
 *
 * Steam's CasketAdded/CasketRemoved notification names the Storage Unit but not
 * the item. A late notification for one item must therefore never confirm the
 * next one, so the item's own `casket_id` is checked first.
 */
export class StorageMover {
  private csgo: any;
  private types: NotificationTypes;
  // Notifications that belong to earlier moves and may still arrive.
  private lateNotifications = new Map<string, number>();
  private fastMoves = new Map<string, SentMove>();

  constructor(csgo: any, types: NotificationTypes) {
    this.csgo = csgo;
    this.types = types;
  }

  private describe(move: StorageMove): SentMove {
    return {
      direction: move.direction,
      casketID: String(move.casketID),
      itemID: String(move.itemID),
      inventory: this.csgo.inventory,
      wasLoaded: Boolean(findItem(this.csgo.inventory, String(move.itemID))),
    };
  }

  private isMoved(move: SentMove) {
    const item = findItem(this.csgo.inventory, move.itemID);
    if (item) {
      return move.direction === 'to'
        ? String(item.casket_id) === move.casketID
        : item.casket_id === undefined;
    }
    if (move.direction === 'to') return move.wasLoaded;
    // After a reconnect Steam sends only the direct inventory. A missing item is
    // then no proof that it has left the Storage Unit.
    return move.wasLoaded && this.csgo.inventory === move.inventory;
  }

  private send(move: SentMove) {
    if (move.direction === 'to') this.csgo.addToCasket(move.casketID, move.itemID);
    else this.csgo.removeFromCasket(move.casketID, move.itemID);
  }

  private expectLateNotification(move: SentMove) {
    const key = `${move.direction}:${move.casketID}`;
    this.lateNotifications.set(key, (this.lateNotifications.get(key) || 0) + 1);
  }

  private takeLateNotification(move: SentMove) {
    const key = `${move.direction}:${move.casketID}`;
    const waiting = this.lateNotifications.get(key) || 0;
    if (waiting === 0) return false;
    this.lateNotifications.set(key, waiting - 1);
    return true;
  }

  /** Moves one item and waits until Steam confirms this exact item. */
  move(request: StorageMove): Promise<MoveResult> {
    const move = this.describe(request);
    if (!this.csgo.haveGCSession) {
      return Promise.resolve([0, 'Casemove is not connected to CS2.']);
    }
    if (move.direction === 'to' && !move.wasLoaded) {
      return Promise.resolve([0, 'This item is no longer in the inventory.']);
    }
    if (move.wasLoaded && this.isMoved(move)) {
      return Promise.resolve([1, move.casketID]);
    }

    return new Promise((resolve) => {
      let finished = false;
      let notified = false;
      let grace: NodeJS.Timeout | undefined;
      const expected = move.direction === 'to'
        ? this.types.CasketAdded
        : this.types.CasketRemoved;

      const finish = (result: MoveResult) => {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);
        clearTimeout(grace);
        clearInterval(poll);
        this.csgo.removeListener('itemCustomizationNotification', onNotification);
        if (!notified) this.expectLateNotification(move);
        resolve(result);
      };
      const onNotification = (itemIDs: any[], type: number) => {
        if (String(itemIDs?.[0]) !== move.casketID) return;
        if (type === this.types.CasketTooFull || type === this.types.CasketInvFull) {
          notified = true;
          finish([0, type === this.types.CasketTooFull
            ? 'The Storage Unit is full.'
            : 'The inventory is full.']);
          return;
        }
        if (type !== expected || notified) return;
        if (!this.isMoved(move) && this.takeLateNotification(move)) return;
        notified = true;
        if (this.isMoved(move)) finish([1, move.casketID]);
        else grace = setTimeout(() => finish([1, move.casketID]), ITEM_UPDATE_GRACE);
      };
      const poll = setInterval(() => {
        if (this.isMoved(move)) finish([1, move.casketID]);
      }, POLL_INTERVAL);
      const timeout = setTimeout(
        () => finish([0, 'Steam did not confirm the move in time.']),
        MOVE_TIMEOUT,
      );

      // Listen before sending, so that a fast answer is not missed.
      this.csgo.on('itemCustomizationNotification', onNotification);
      this.send(move);
    });
  }

  /** Fast mode: sends the request only. Call verify() after the last item. */
  sendFast(request: StorageMove) {
    const move = this.describe(request);
    this.fastMoves.set(`${move.direction}:${move.itemID}`, move);
    this.expectLateNotification(move);
    this.send(move);
  }

  /** Returns the IDs of fast-mode items that Steam has not moved. */
  verify(requests: StorageMove[]): Promise<string[]> {
    const moves = requests.map((request) => (
      this.fastMoves.get(`${request.direction}:${String(request.itemID)}`) || this.describe(request)
    ));
    this.fastMoves.clear();

    return new Promise((resolve) => {
      const startedAt = Date.now();
      let waiting = moves;
      const check = () => {
        waiting = waiting.filter((move) => !this.isMoved(move));
        if (waiting.length === 0 || Date.now() - startedAt >= VERIFY_TIMEOUT) {
          resolve(waiting.map((move) => move.itemID));
          return;
        }
        setTimeout(check, POLL_INTERVAL * 2);
      };
      check();
    });
  }
}
