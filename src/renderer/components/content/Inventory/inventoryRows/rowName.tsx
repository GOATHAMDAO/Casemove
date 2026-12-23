import { PencilIcon, TagIcon } from "@heroicons/react/solid";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { setRenameModal } from "../../../../../renderer/store/actions/modalMove actions";
import { classNames } from "../../shared/filters/inventoryFunctions";
import { ItemRarityImage } from "../../shared/itemRarity";


export function RowProduct({ itemRow }) {
  const dispatch = useDispatch();
  const hasName = itemRow.item_name?.trim();

  const displayName = itemRow.item_customname || itemRow.item_name;

  let marketHashName = itemRow.item_name;
  if (itemRow.item_paint_wear != undefined) {
    marketHashName = itemRow.item_name + ' (' + itemRow.item_wear_name + ')';
  }


  return (
    <>
      <td className="table-cell px-6 py-3 max-w-0 w-full overflow-hidden text-sm font-normal text-gray-900 dark:text-dark-white">
        <div className="flex items-center space-x-3 lg:pl-2">
          <div
            className={classNames(
              itemRow.bgColorClass,
              'shrink-0 w-2.5 h-2.5 rounded-full'
            )}
            aria-hidden="true"
          />
          <a
            href={`https://steamcommunity.com/market/listings/730/${marketHashName.replaceAll('Holo/Foil', 'Holo-Foil')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
            style={{ textDecoration: 'none' }}
          >
            <ItemRarityImage itemRow={itemRow} />
          </a>

          <span>
            <span className="flex">
              {hasName ? (
                itemRow.item_customname !== null ? (
                  itemRow.item_customname
                ) : (
                  displayName
                )
              ) : (
                <span>
                  <a
                    href="https://forms.gle/6qZ8N2ES8CdeavcVA"
                    target="_blank"
                    className="font-medium text-indigo-600 hover:text-indigo-500"
                  >
                    An error occurred. Please report this here.
                  </a>
                  <br />
                  <button
                    className="px-2.5 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    onClick={() =>
                      navigator.clipboard.writeText(JSON.stringify(itemRow))
                    }
                  >
                    COPY REF
                  </button>
                </span>
              )}
              
              {itemRow.item_name !== '' &&
                itemRow.item_customname !== null &&
                !itemRow.item_url.includes('casket') ? (
                <TagIcon className="h-3 w-3 ml-1" />
              ) : (
                ''
              )}
              
              {itemRow.equipped_t ? (
                <span className="ml-1 h-3 leading-3 pl-1 pr-1 text-white dark:text-dark-white text-center font-medium bg-dark-level-four rounded-full text-xs">
                  T
                </span>
              ) : (
                ''
              )}
              
              {itemRow.equipped_ct ? (
                <span className="ml-1 h-3 leading-3 pl-1 pr-1 text-center text-white dark:text-dark-white font-medium bg-dark-level-four rounded-full text-xs">
                  CT
                </span>
              ) : (
                ''
              )}

              {itemRow.item_url.includes('casket') ? (
                <Link
                  to=""
                  className="text-gray-500"
                  onClick={() =>
                    dispatch(
                      setRenameModal(
                        itemRow.item_id,
                        itemRow.item_customname !== null
                          ? itemRow.item_customname
                          : itemRow.item_name
                      )
                    )
                  }
                >
                  <PencilIcon className="h-4 w-5 pb-1" />
                </Link>
              ) : (
                ''
              )}
            </span>
            
            <span className="text-gray-500" title={itemRow.item_paint_wear}>
              {itemRow.item_customname !== null ? itemRow.item_name : ''}
              {itemRow.item_customname !== null &&
                itemRow.item_paint_wear !== undefined
                ? ' - '
                : ''}
              {itemRow.item_paint_wear !== undefined
                ? itemRow.item_wear_name
                : ''}
            </span>
          </span>
        </div>
      </td>
    </>
  );
}
