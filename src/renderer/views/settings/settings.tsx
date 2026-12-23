import { useEffect, useState } from 'react';
import { Switch } from '@headlessui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setDevmode,
  setSteamLoginShow,
  setFastMove,
} from '../../../renderer/store/actions/settings';
import { classNames } from '../../../renderer/components/content/shared/filters/inventoryFunctions';
import ColumnsDropDown from '../../../renderer/components/content/shared/dropdownRows';

export default function settingsPage() {
  const dispatch = useDispatch();
  const settingsData = useSelector((state: any) => state.settingsReducer);


  // Fastmove
  async function updateShowSteamLogin() {
    const correctValue = !(await window.electron.store.get('steamLogin'));
    setShowSteamLogin(correctValue);
    await window.electron.store.set('steamLogin', correctValue);
    dispatch(setSteamLoginShow(correctValue));
  }
  const [showSteamLogin, setShowSteamLogin] = useState(settingsData.steamLoginShow);

  // Fastmove
  async function updateFastMove() {
    const correctValue = !(await window.electron.store.get('fastmove'));
    setFastMoveStatus(correctValue);
    await window.electron.store.set('fastmove', correctValue);
    dispatch(setFastMove(correctValue));
  }
  const [fastMoveStatus, setFastMoveStatus] = useState(settingsData.fastMove);

  // Dark mode
  async function updateDevMode() {
    const correctValue = !(await window.electron.store.get('devmode.value'));
    setDevModeStatus(correctValue);
    await window.electron.store.set('devmode.value', correctValue);
    dispatch(setDevmode(correctValue));
  }
  const [devModeStatus, setDevModeStatus] = useState(settingsData.devmode);

  const [darkTheme, setDarkTheme] = useState(true);
  useEffect(() => {
    window.electron.store.get('theme').then((savedTheme) => {
      setDarkTheme(savedTheme !== 'light');
    });
  }, []);

  async function updateTheme() {
    const nextTheme = !darkTheme;
    setDarkTheme(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme);
    window.electron.store.set('theme', nextTheme ? 'dark' : 'light');
    window.dispatchEvent(
      new CustomEvent('casemove-theme-change', {
        detail: nextTheme ? 'dark' : 'light',
      }),
    );
  }


  const [priceEmpireApiKey, setPriceEmpireApiKey] = useState('');
  const [priceEmpireConfigured, setPriceEmpireConfigured] = useState(false);
  const [priceEmpireSaving, setPriceEmpireSaving] = useState(false);
  const [priceEmpireExcludedPortfolios, setPriceEmpireExcludedPortfolios] = useState('');
  const [priceEmpireExclusionsSaving, setPriceEmpireExclusionsSaving] = useState(false);

  useEffect(() => {
    window.electron.ipcRenderer.priceEmpireApiKeyConfigured()
      .then((configured: boolean) => setPriceEmpireConfigured(Boolean(configured)))
      .catch(() => setPriceEmpireConfigured(false));
    window.electron.ipcRenderer.getPriceEmpireExcludedPortfolios()
      .then((names: string[]) => setPriceEmpireExcludedPortfolios((names || []).join('\n')))
      .catch(() => setPriceEmpireExcludedPortfolios(''));
  }, []);

  async function savePriceEmpireApiKey() {
    if (!priceEmpireApiKey.trim()) return;
    setPriceEmpireSaving(true);
    try {
      const configured = await window.electron.ipcRenderer.setPriceEmpireApiKey(priceEmpireApiKey);
      setPriceEmpireConfigured(Boolean(configured));
      setPriceEmpireApiKey('');
    } finally {
      setPriceEmpireSaving(false);
    }
  }

  async function savePriceEmpireExclusions() {
    setPriceEmpireExclusionsSaving(true);
    try {
      const savedNames = await window.electron.ipcRenderer.setPriceEmpireExcludedPortfolios(
        priceEmpireExcludedPortfolios.split(/[\n,]/).map((name) => name.trim()).filter(Boolean),
      );
      setPriceEmpireExcludedPortfolios((savedNames || []).join('\n'));
    } finally {
      setPriceEmpireExclusionsSaving(false);
    }
  }

  return (
    <>
      {/*
        This example requires updating your template:
        ```
        <html class="h-full bg-white">
        <body class="h-full">
        ```
      */}
      <div>
        {/* Page title & actions */}
        <div className="border-b border-gray-200 px-4 py-4 sm:flex sm:items-center sm:justify-between sm:px-6 lg:px-8 dark:border-opacity-50">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-medium leading-6 text-gray-900 sm:truncate dark:text-dark-white">
              Settings
            </h1>
          </div>
        </div>

        {/* Content area */}
        <div className="">
          <div className="max-w-4xl mx-auto flex flex-col md:px-8 xl:px-0">
            <main className="flex-1">
              <div className="relative max-w-4xl mx-auto md:px-8 xl:px-0">
                <div className="pb-16">
                  <div className="px-4 sm:px-6 md:px-0">
                    <div className="py-6">
                      {/* Description list with inline editing */}
                      <div className="divide-y divide-gray-200">
                        <div className="">
                        <h3 className="text-lg pt-5 leading-6 font-medium text-gray-900 dark:text-dark-white">
                                General settings
                              </h3>
                              <p className="max-w-2xl text-sm text-gray-500">
                                Toggles the general application settings
                              </p>
                          <dl className="divide-y divide-gray-200 dark:divide-opacity-50">

                          <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4">
                            <dt className="text-sm font-medium text-gray-900 dark:text-dark-white">
                              Dark theme <br />
                              <span className="text-gray-400">
                                Switch between the light and black interface.
                              </span>
                            </dt>
                            <dd className="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                              <span className="grow"></span>
                              <span className="flex items-center ml-4 shrink-0">
                                <Switch
                                  checked={darkTheme}
                                  onChange={updateTheme}
                                  className={classNames(
                                    darkTheme ? 'bg-green-600 dark:bg-green-700' : 'bg-gray-200',
                                    'relative inline-flex mr-3 shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none'
                                  )}
                                >
                                  <span
                                    className={classNames(
                                      darkTheme ? 'translate-x-5' : 'translate-x-0',
                                      'pointer-events-none relative inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200'
                                    )}
                                  />
                                </Switch>
                              </span>
                            </dd>
                          </div>


                          <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4">
                            <dt className="text-sm font-medium text-gray-900 dark:text-dark-white">
                                Show close popup <br />
                                <span className="text-gray-400">
                                  {' '}
                                  Shows a popup when you login and steam is open to close it.
                                </span>
                              </dt>

                              <dd className="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                <span className="grow"></span>
                                <span className="flex items-center ml-4 shrink-0">
                                  <Switch
                                     checked={showSteamLogin}
                                    onChange={() => updateShowSteamLogin()}
                                    className={classNames(
                                      showSteamLogin
                                        ? 'bg-indigo-600 dark:bg-indigo-700'
                                        : 'bg-gray-200',
                                      'relative inline-flex mr-3 shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none'
                                    )}
                                  >
                                    <span
                                      className={classNames(
                                        showSteamLogin
                                          ? 'translate-x-5'
                                          : 'translate-x-0',
                                        'pointer-events-none relative inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200'
                                      )}
                                    >
                                      <span
                                        className={classNames(
                                          showSteamLogin
                                            ? 'opacity-0 ease-out duration-100'
                                            : 'opacity-100 ease-in duration-200',
                                          'absolute inset-0 h-full w-full flex items-center justify-center transition-opacity'
                                        )}
                                        aria-hidden="true"
                                      >
                                        <svg
                                          className="h-3 w-3 text-gray-400"
                                          fill="none"
                                          viewBox="0 0 12 12"
                                        >
                                          <path
                                            d="M4 8l2-2m0 0l2-2M6 6L4 4m2 2l2 2"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                      </span>
                                      <span
                                        className={classNames(
                                          fastMoveStatus
                                            ? 'opacity-100 ease-in duration-200'
                                            : 'opacity-0 ease-out duration-100',
                                          'absolute inset-0 h-full w-full flex items-center justify-center transition-opacity'
                                        )}
                                        aria-hidden="true"
                                      >
                                        <svg
                                          className="h-3 w-3 text-indigo-600"
                                          fill="currentColor"
                                          viewBox="0 0 12 12"
                                        >
                                          <path d="M3.707 5.293a1 1 0 00-1.414 1.414l1.414-1.414zM5 8l-.707.707a1 1 0 001.414 0L5 8zm4.707-3.293a1 1 0 00-1.414-1.414l1.414 1.414zm-7.414 2l2 2 1.414-1.414-2-2-1.414 1.414zm3.414 2l4-4-1.414-1.414-4 4 1.414 1.414z" />
                                        </svg>
                                      </span>
                                    </span>
                                  </Switch>
                                </span>
                              </dd>
                            </div>
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4">

                              <dt className="text-sm font-medium text-gray-900 dark:text-dark-white">
                                Fastmove <br />
                                <span className="text-gray-400">
                                  {' '}
                                  Increases the speed, moving might fail more often.
                                </span>
                              </dt>
                              <dd className="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                <span className="grow"></span>
                                <span className="flex items-center ml-4 shrink-0">
                                  <Switch
                                    checked={window.electron.store.get(
                                      'fastmove'
                                    )}
                                    onChange={() => updateFastMove()}
                                    className={classNames(
                                      fastMoveStatus
                                        ? 'bg-indigo-600 dark:bg-indigo-700'
                                        : 'bg-gray-200',
                                      'relative inline-flex mr-3 shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none'
                                    )}
                                  >
                                    <span
                                      className={classNames(
                                        fastMoveStatus
                                          ? 'translate-x-5'
                                          : 'translate-x-0',
                                        'pointer-events-none relative inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200'
                                      )}
                                    >
                                      <span
                                        className={classNames(
                                          fastMoveStatus
                                            ? 'opacity-0 ease-out duration-100'
                                            : 'opacity-100 ease-in duration-200',
                                          'absolute inset-0 h-full w-full flex items-center justify-center transition-opacity'
                                        )}
                                        aria-hidden="true"
                                      >
                                        <svg
                                          className="h-3 w-3 text-gray-400"
                                          fill="none"
                                          viewBox="0 0 12 12"
                                        >
                                          <path
                                            d="M4 8l2-2m0 0l2-2M6 6L4 4m2 2l2 2"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                      </span>
                                      <span
                                        className={classNames(
                                          fastMoveStatus
                                            ? 'opacity-100 ease-in duration-200'
                                            : 'opacity-0 ease-out duration-100',
                                          'absolute inset-0 h-full w-full flex items-center justify-center transition-opacity'
                                        )}
                                        aria-hidden="true"
                                      >
                                        <svg
                                          className="h-3 w-3 text-indigo-600"
                                          fill="currentColor"
                                          viewBox="0 0 12 12"
                                        >
                                          <path d="M3.707 5.293a1 1 0 00-1.414 1.414l1.414-1.414zM5 8l-.707.707a1 1 0 001.414 0L5 8zm4.707-3.293a1 1 0 00-1.414-1.414l1.414 1.414zm-7.414 2l2 2 1.414-1.414-2-2-1.414 1.414zm3.414 2l4-4-1.414-1.414-4 4 1.414 1.414z" />
                                        </svg>
                                      </span>
                                    </span>
                                  </Switch>
                                </span>
                              </dd>
                            </div>
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4">

                              <dt className="text-sm font-medium text-gray-900 dark:text-dark-white">
                                Dev mode <br />
                                <span className="text-gray-400">
                                  {' '}
                                  Gives addtional dev features
                                </span>
                              </dt>
                              <dd className="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                <span className="grow"></span>
                                <span className="flex items-center ml-4 shrink-0">
                                  <Switch
                                    checked={devModeStatus}
                                    onChange={() => updateDevMode()}
                                    className={classNames(
                                      devModeStatus
                                        ? 'bg-indigo-600 dark:bg-indigo-700'
                                        : 'bg-gray-200',
                                      'relative inline-flex mr-3 shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none'
                                    )}
                                  >
                                    <span
                                      className={classNames(
                                        devModeStatus
                                          ? 'translate-x-5'
                                          : 'translate-x-0',
                                        'pointer-events-none relative inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200'
                                      )}
                                    >
                                      <span
                                        className={classNames(
                                          devModeStatus
                                            ? 'opacity-0 ease-out duration-100'
                                            : 'opacity-100 ease-in duration-200',
                                          'absolute inset-0 h-full w-full flex items-center justify-center transition-opacity'
                                        )}
                                        aria-hidden="true"
                                      >
                                        <svg
                                          className="h-3 w-3 text-gray-400"
                                          fill="none"
                                          viewBox="0 0 12 12"
                                        >
                                          <path
                                            d="M4 8l2-2m0 0l2-2M6 6L4 4m2 2l2 2"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                      </span>
                                      <span
                                        className={classNames(
                                          devModeStatus
                                            ? 'opacity-100 ease-in duration-200'
                                            : 'opacity-0 ease-out duration-100',
                                          'absolute inset-0 h-full w-full flex items-center justify-center transition-opacity'
                                        )}
                                        aria-hidden="true"
                                      >
                                        <svg
                                          className="h-3 w-3 text-indigo-600"
                                          fill="currentColor"
                                          viewBox="0 0 12 12"
                                        >
                                          <path d="M3.707 5.293a1 1 0 00-1.414 1.414l1.414-1.414zM5 8l-.707.707a1 1 0 001.414 0L5 8zm4.707-3.293a1 1 0 00-1.414-1.414l1.414 1.414zm-7.414 2l2 2 1.414-1.414-2-2-1.414 1.414zm3.414 2l4-4-1.414-1.414-4 4 1.414 1.414z" />
                                        </svg>
                                      </span>
                                    </span>
                                  </Switch>
                                </span>
                              </dd>
                            </div>
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4">

                              <dt className="text-sm font-medium text-gray-900 dark:text-dark-white">
                              Columns <br />
                                <span className="text-gray-400">
                                  {' '}
                                  Select which columns to display
                                </span>
                              </dt>
                              <dd className="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                <span className="grow"></span>
                                <span className="flex items-center ml-4 shrink-0">
                                  <ColumnsDropDown />
                                </span>
                              </dd>
                            </div>
                          </dl>
                        </div>
                      </div>

                      <div className="mt-10 divide-y divide-gray-200 dark:divide-opacity-50">
                        <div className="space-y-1">
                          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-dark-white">
                            PriceEmpire report comparison
                          </h3>
                          <p className="max-w-2xl text-sm text-gray-500">
                            The API key is stored locally and is never displayed after saving.
                          </p>
                          <dl className="divide-y divide-gray-200 dark:divide-opacity-50">
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4">
                              <dt className="text-sm font-medium text-gray-900 dark:text-dark-white">
                                PriceEmpire API key<br />
                                <span className="text-gray-400">
                                  {priceEmpireConfigured ? 'A key is saved on this computer. Excel exports include all PriceEmpire portfolios.' : 'Required to compare all PriceEmpire portfolios in the Excel export.'}
                                </span>
                              </dt>
                              <dd className="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                <div className="flex w-full max-w-md gap-2">
                                  <input
                                    type="password"
                                    value={priceEmpireApiKey}
                                    onChange={(event) => setPriceEmpireApiKey(event.target.value)}
                                    placeholder={priceEmpireConfigured ? 'Enter a new key to replace it' : 'Paste API key'}
                                    className="min-w-0 flex-1 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-dark-level-one dark:text-dark-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={savePriceEmpireApiKey}
                                    disabled={priceEmpireSaving || !priceEmpireApiKey.trim()}
                                    className="rounded bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {priceEmpireSaving ? 'Saving…' : 'Save'}
                                  </button>
                                </div>
                              </dd>
                            </div>
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4">
                              <dt className="text-sm font-medium text-gray-900 dark:text-dark-white">
                                Ignore PriceEmpire portfolios<br />
                                <span className="text-gray-400">
                                  Their items will not be counted in the Excel comparison. One name or slug per line.
                                </span>
                              </dt>
                              <dd className="mt-1 flex text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                <div className="flex w-full max-w-md gap-2">
                                  <textarea
                                    value={priceEmpireExcludedPortfolios}
                                    onChange={(event) => setPriceEmpireExcludedPortfolios(event.target.value)}
                                    rows={2}
                                    placeholder="Portfolio name or slug"
                                    className="min-w-0 flex-1 resize-y rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-dark-level-one dark:text-dark-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={savePriceEmpireExclusions}
                                    disabled={priceEmpireExclusionsSaving}
                                    className="self-start rounded bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {priceEmpireExclusionsSaving ? 'Saving…' : 'Save'}
                                  </button>
                                </div>
                              </dd>
                            </div>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
