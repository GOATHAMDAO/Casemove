# README_Setup: installing and using Casemove

[Русская версия](README_Setup-RU.md)

Casemove moves Counter-Strike 2 items into Storage Units and back, and shows what you have and how many. You do not need any programming knowledge, and you do not need the game installed.

**Contents:** [Installation](#installation) · [First sign-in](#first-sign-in) · [How to use it](#how-to-use-it) · [Where is my data stored?](#where-is-my-data-stored) · [Can I get banned?](#can-i-get-banned-for-this) · [If something does not work](#if-something-does-not-work) · [Update](#how-to-update) · [Uninstall](#how-to-uninstall)

## Installation

You need a computer with 64-bit Windows 10 or 11, an internet connection and a phone with the Steam app.

There are two ways. **If you are not sure, choose the first one.**

| | Option 1: installer | Option 2: program folder |
|---|---|---|
| Who it is for | Almost everyone | If the installer does not work for you |
| How long it takes | A couple of minutes | 10–20 minutes |
| Space needed | About 1 GB | About 5 GB |
| How to open it later | From the Start menu | With `Start-Casemove.bat` |

### Option 1. Installer

1. **[Download Casemove-Setup.exe](https://github.com/GOATHAMDAO/Casemove/releases/latest/download/Casemove-Setup.exe)**.
2. Double-click the downloaded file.
3. Wait. Casemove installs and then opens by itself, there is no "Next" to click.

That is all. Go to [First sign-in](#first-sign-in).

**How to open it later.** You need the installer only once. After that, click the Start button, type `casemove` and press Enter. There is usually a desktop shortcut too.

**You can delete the downloaded `Casemove-Setup.exe`**, the app keeps working. This option does not need `Install-Casemove.bat` or `Start-Casemove.bat`.

### Option 2. Program folder

**Step 1. Download and extract**

1. [Download the ZIP archive](https://github.com/GOATHAMDAO/Casemove/archive/refs/heads/main.zip).
2. Find it in your Downloads folder, right-click it and choose **Extract All…**.
3. Enter a short path such as `C:\Casemove` and click **Extract**. If the path is too long, the installation may fail.

The files do not work from inside the archive, so always extract it first.

**Step 2. Install (once)**

1. Open the extracted folder, then the `Casemove-main` folder inside it.
2. Double-click **`Install-Casemove.bat`**. A black window opens.
3. Keep it open until you see the word **DONE**. This usually takes 5–15 minutes. A lot of text on the screen is normal.
4. Close the window.

Everything needed is downloaded for you, including Node.js if you do not have it. It goes into the same folder and changes nothing in Windows.

**Step 3. Start**

Double-click **`Start-Casemove.bat`**. The first start can take 1–3 minutes. Keep the black window open while you use the app.

Next time you only need this file.

### If Windows shows a warning

This happens because the app has no paid digital signature. Continue only if you downloaded it from the links on this page:

- in the blue window, click **More info** → **Run anyway**;
- in the "The publisher could not be verified" window, click **Run**;
- if the browser does not want to save the file, choose **Save** or **Keep**.

---

## First sign-in

1. Open Casemove. A QR code appears.
2. Open the Steam app on your phone and go to **Steam Guard**.
3. Scan the QR code and approve the sign-in.
4. Wait until Casemove connects to CS2.

If the code does not work, click **Get a new QR code**.

The **Remember for later** box keeps you signed in, so you do not have to scan a code every time. Clear it on a shared computer or one that is not yours.

> Close CS2 before you sign in. You cannot play and use Casemove on the same account at the same time.

---

## How to use it

### Put items into a Storage Unit

1. Choose **Transfer | To** on the left.
2. Click the Storage Unit that you want to fill.
3. Type a quantity next to each item. The lightning icon ⚡ selects all of them.
4. Look at the top: **left** shows how much space will remain.
5. Click **Insert** and wait until it finishes.

### Take items out of a Storage Unit

1. Choose **Transfer | From** on the left.
2. Click the Storage Unit and wait for the list.
3. Type a quantity next to each item.
4. Click **Move** and wait until it finishes.

If Steam does not confirm some of the items, Casemove tells you. They are not lost: refresh the list and check where they are before you try again.

**Tip:** the first time, move one or two cheap items to get used to it.

### See all your items

Open **Inventory**. The round arrow button refreshes the list.

The coloured line under a picture shows the item's rarity. Hold the mouse over the picture to see its name.

### Rename a Storage Unit

Click the pencil next to the Storage Unit, type a new name and click **Confirm**.

### Make an Excel report

1. Sign in to every account you want in the report, with **Remember for later** ticked.
2. Open **Inventory** and click **Export all to Excel**.
3. The finished file appears in your Downloads folder.

The report shows how many of each item you have in total, in Storage Units and on each account. If an account or a Storage Unit could not be read, **NOT included** appears under the button with the details.

### Send items to another account of yours

1. First sign in to both accounts with **Remember for later** ticked.
2. Open **Transfer | Saved account** and choose the recipient.
3. The first time, paste that account's trade link. The screen says where to find it in Steam.
4. Choose the items and click **Send**. The app shows a list, so check it.
5. If Casemove asks you to, confirm the trade in Steam Guard on your phone.

Items with a trade hold and items inside Storage Units are not shown in this list.

### Compare with PriceEmpire (optional)

This is only for people who keep a portfolio on the PriceEmpire website.

1. Open **Settings** and find **PriceEmpire report comparison**.
2. Paste your API key and click **Save**.

The comparison columns in Excel are then filled in. A positive number in **Add / Remove** means "add to the portfolio", a negative one means "remove". The second sheet shows the average purchase price.

---

## Where is my data stored?

**Everything is saved on your computer**, in the folder `%APPDATA%\casemove`. To open it, press `Win + R`, paste this address and press Enter.

| What | How it is stored |
|---|---|
| Steam password | Not saved |
| Saved sign-in (Remember for later) | Encrypted by Windows |
| PriceEmpire key | Encrypted by Windows |
| Steam Guard shared secret, if you entered it yourself | Encrypted by Windows |
| Account names, SteamIDs, trade links, settings | On your computer, but without strong encryption |
| Excel reports | Ordinary files in your Downloads folder |

**Which sites the app connects to:**

- **Steam and CS2**, to sign in, show items and move them;
- **GitHub and image servers**, to get item names and pictures and check for a new version;
- **PriceEmpire**, only if you added a key yourself.

Your items, accounts and keys are not sent to the Casemove developers.

**Never share:**

- the `%APPDATA%\casemove` folder;
- the QR code from the sign-in page;
- your PriceEmpire key.

Send an Excel report only to people you trust as well: it contains your account names and a list of your items.

**How to delete your data:**

1. In the list of saved profiles, click the bin icon next to an account.
2. To erase everything, close Casemove and delete the `%APPDATA%\casemove` folder.
3. To disconnect the app on Steam's side, open the security section of your Steam settings and sign out on all devices.

## Can I get banned for this?

Casemove does not touch the game or change its files, so we see no reason for a VAC ban. But it is an unofficial app that Valve has neither checked nor approved. Steam's rules restrict automation, so nobody can give you a full guarantee. You use the app at your own risk.

---

## If something does not work

**It says "Casemove is not installed yet" or "Node.js was not found".** Run `Install-Casemove.bat`.

**The installation stopped with an error.** Check your internet connection and run `Install-Casemove.bat` again. It continues with whatever is missing. If the error comes back, move the folder to a shorter path such as `C:\Casemove`.

**It says "This folder does not contain the whole program".** Some files are missing. Download the ZIP from the link in option 2.

**There is an error instead of a QR code.** Steam did not answer. Look at the version number in the bottom left corner. If it says **v2.3.12**, download the new installer: the old one had a bug that kept the QR code from appearing. If your version is newer, click **Get a new QR code**. If that does not help, turn off your VPN and try again in a few minutes.

**The app window does not open.** Check that you extracted the archive, and wait 3 minutes. If that does not help, read the error in the black window.

**Storage Units take long to load.** They are read one at a time, and large ones need time. Keep the app open. If an error appears, click the round arrow.

**No connection to CS2.** Close CS2 on every computer that uses this account and click **Retry connection**.

**It asks me to sign in again.** A saved sign-in expires after a while. Scan the QR code again.

**I cannot find the Excel file.** It is in your Downloads folder. Its name starts with `casemove-inventory-report`.

**An item cannot be sent in a trade.** It probably has a trade hold or is inside a Storage Unit. Take it out with **Transfer | From** first.

## How to update

- **Option 1:** close Casemove, download the new `Casemove-Setup.exe` and open it. You do not need to remove the old version. The version number is in the bottom left corner of the app.
- **Option 2:** download the new ZIP, extract it to a new folder and repeat steps 2 and 3. You can delete the old folder afterwards.

Your saved accounts and settings stay, because they are kept separately from the app.

## How to uninstall

- **Option 1:** open Windows **Settings** → **Apps**, find `casemove` and click **Uninstall**.
- **Option 2:** delete the program folder.

Your saved accounts stay on the computer. To erase them too, see [Where is my data stored?](#where-is-my-data-stored)

---

## About

Casemove was created by [Nombers](https://github.com/nombersDev/casemove). This is a modified version of that app. It is free and licensed under [GPL-3.0](LICENSE), without any warranty. Casemove is not affiliated with Valve or Steam.

For developers: [how to build the installer](BUILD-WINDOWS.md).
