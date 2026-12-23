/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useRef, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  cancelModal,
  closeMoveModal,
  modalResetStorageIdsToClearFrom,
  moveModalAddToFail,
  moveModalResetPayload,
  moveModalUpdate,
} from '../../../../../renderer/store/actions/modalMove actions';
import { moveToClearAll } from '../../../../../renderer/store/actions/moveToActions';
import { removeInventoryItems } from '../../../../../renderer/store/inventory/inventoryActions';
import {
  moveFromClearAll,
} from '../../../../../renderer/store/actions/moveFromActions';

export default function MoveModal() {
  const waitTime = 100;
  const processedMove = useRef('');
  const batch = useRef({ key: '', fastMoves: [] as any[], failed: 0, cancelled: false });
  const [unconfirmedItems, setUnconfirmedItems] = useState(0);
  const dispatch = useDispatch();
  const modalData = useSelector((state: any) => state.modalMoveReducer);
  const settingsData = useSelector((state: any) => state.settingsReducer);
  async function cancelMe() {
    batch.current.cancelled = true;
    window.electron.ipcRenderer.refreshInventory();
    dispatch(closeMoveModal());
    dispatch(cancelModal(modalData.modalPayload['key']));

    dispatch(closeMoveModal());
    if (modalData.modalPayload['type'] == 'to') {
      dispatch(moveToClearAll());
    }
    if (modalData.modalPayload['type'] == 'from') {
      dispatch(moveFromClearAll());
    }
    dispatch(modalResetStorageIdsToClearFrom());
    dispatch(moveModalResetPayload());
  }

  const fastMode = settingsData.fastMove;

  async function runModal() {
    const payload = modalData.modalPayload;
    if (!modalData.moveOpen || modalData.doCancel.includes(payload['key'])) return;

    if (batch.current.key !== payload['key']) {
      batch.current = { key: payload['key'], fastMoves: [], failed: 0, cancelled: false };
      setUnconfirmedItems(0);
    }
    const currentBatch = batch.current;
    const direction = payload['type'];
    const moveItem = direction == 'to'
      ? window.electron.ipcRenderer.moveToStorageUnit
      : window.electron.ipcRenderer.moveFromStorageUnit;
    const addFailed = () => {
      currentBatch.failed += 1;
      dispatch(moveModalAddToFail());
    };

    try {
      const result = await moveItem(payload['storageID'], payload['itemID'], Boolean(fastMode));
      if (!Array.isArray(result) || result[0] !== 1) {
        throw new Error(result?.[1] || 'Steam did not confirm the move.');
      }
      if (fastMode) {
        currentBatch.fastMoves.push({
          direction,
          casketID: payload['storageID'],
          itemID: payload['itemID'],
        });
        await new Promise((r) => setTimeout(r, waitTime));
      }
      if (direction == 'to') dispatch(removeInventoryItems([payload['itemID']]));
    } catch (error) {
      console.error('Storage Unit move failed:', error);
      addFailed();
    }

    // Fast mode does not wait for each item, so check all of them at the end.
    if (payload['isLast'] && currentBatch.fastMoves.length > 0 && !currentBatch.cancelled) {
      try {
        const failedIDs = await window.electron.ipcRenderer.verifyStorageMoves(currentBatch.fastMoves);
        failedIDs.forEach(addFailed);
      } catch (error) {
        console.error('Storage Unit check failed:', error);
        currentBatch.fastMoves.forEach(addFailed);
      }
    }
    if (currentBatch.cancelled) return;

    dispatch(moveModalUpdate());
    if (payload['isLast']) {
      dispatch(direction == 'to' ? moveToClearAll() : moveFromClearAll());
      setUnconfirmedItems(currentBatch.failed);
      // The game coordinator often publishes its changed inventory a
      // moment after the move. Refreshing immediately could reinsert the
      // old row into the UI.
      setTimeout(() => window.electron.ipcRenderer.refreshInventory(), 1500);
    }
  }
  // Do not start Steam commands during render. React can render a component
  // more than once, which previously let a completed step leave an invisible
  // Dialog layer over the application and block all clicks.
  useEffect(() => {
    const payload = modalData.modalPayload || {};
    if (!modalData.moveOpen || !payload.itemID) {
      processedMove.current = '';
      return;
    }

    const operationID = `${payload.key || ''}:${payload.type || ''}:${payload.storageID || ''}:${payload.itemID}`;
    if (processedMove.current === operationID) return;

    processedMove.current = operationID;
    void runModal();
  }, [
    modalData.moveOpen,
    modalData.modalPayload?.key,
    modalData.modalPayload?.type,
    modalData.modalPayload?.storageID,
    modalData.modalPayload?.itemID,
  ]);
  const devMode = false;

  return (
    <>
    {unconfirmedItems > 0 && (
      <div
        role="alert"
        className="fixed bottom-4 right-4 z-20 max-w-sm rounded-lg border border-red-500 bg-white p-4 text-sm text-gray-900 shadow-xl dark:bg-dark-level-three dark:text-dark-white"
      >
        <p>
          Steam did not confirm {unconfirmedItems} item(s). Check the lists below before moving them again.
        </p>
        <button
          type="button"
          onClick={() => setUnconfirmedItems(0)}
          className="mt-3 rounded bg-green-600 px-3 py-1.5 font-medium text-white hover:bg-green-700"
        >
          OK
        </button>
      </div>
    )}
    <Transition.Root
      show={
        modalData.doCancel.includes(modalData.modalPayload['key'])
          ? false
          : Object.keys(modalData.modalPayload).length == 0
          ? devMode
          : modalData.moveOpen
      }
      as={Fragment}
    >
      <Dialog
        as="div"
        className="fixed z-10 inset-0 overflow-y-auto"
        onClose={() => cancelMe()}
      >
        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Dialog.Panel className="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-opacity-85 transition-opacity" />
          </Transition.Child>

          {/* This element is to trick the browser into centering the modal contents. */}
          <span
            className="hidden sm:inline-block sm:align-middle sm:h-screen"
            aria-hidden="true"
          >
            &#8203;
          </span>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enterTo="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <div className="inline-block align-bottom bg-white dark:bg-dark-level-two rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
              <div>
                <div className="mx-auto flex items-center  justify-center h-14 w-14 rounded-full bg-blue-500 dark:bg-blue-700">
                  <span className="animate-ping absolute inline-flex h-14 w-14 rounded-full dark:bg-blue-700 opacity-75"></span>
                  <span className="text-white dark:text-dark-white">
                    {modalData.modalPayload['number']}
                  </span>
                </div>
                <div className="mt-3 text-center sm:mt-5">
                  <Dialog.Title
                    as="h3"
                    className="text-lg leading-6 font-medium text-gray-900 dark:text-dark-white"
                  >
                    {modalData.modalPayload['name']}
                  </Dialog.Title>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Please wait while the app moves your items.
                      {fastMode == false ? ' \nWant to speed this up? Enable fastmove in the settings.': ''}
                    </p>

                    {modalData.totalFailed == 0 ? (
                      ''
                    ) : (
                      <p className="text-sm text-red-500">
                        Total failed: {modalData.totalFailed}
                      </p>
                    )}
                  </div>
                </div>
              </div>


              <div className="mt-5 sm:mt-6">
                <button
                  type="button"
                  className="dark:bg-dark-level-two dark:text-dark-white mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:col-start-1 sm:text-sm"
                  onClick={() => cancelMe()}
                >
                  Cancel
                </button>
              </div>
              <div className="flex flex-wrap content-center items-center justify-center mr-3 mt-2 text-gray-400 dark:text-dark-white text-xs font-medium uppercase tracking-wide">

          {/* This element is to trick the browser into centering the modal contents.
            <div>
              ENABLE FAST MODE
            </div> */}




          </div>
            </div>

          </Transition.Child>

        </div>
      </Dialog>
    </Transition.Root>
    </>
  );
}
