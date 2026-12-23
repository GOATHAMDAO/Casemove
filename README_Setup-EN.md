# README_Setup: installing and using Casemove

[Русская версия](README_Setup-RU.md)

This is the setup and user guide for Casemove. You do not need any programming knowledge.

Casemove helps you keep your Counter-Strike 2 inventory tidy. With it you can:

- move items into Storage Units and back, many at a time;
- see what you have and how many, in your inventory and in your Storage Units;
- rename Storage Units;
- switch between your own Steam accounts;
- send items to another account of yours in a trade offer;
- save a "what and how many" report to Excel.

**You do not need to install CS2.** This guide is for people who have never done any programming.

## Safety in short

- **Your data is stored only on your computer.** Casemove has no server of its own and no sign-up.
- **Your Steam password is not saved.** The easiest way to sign in is a QR code and your phone, so you never have to type the password.
- **The code is open**, so anyone can check it.

Details are in [Where is my data stored?](#where-is-my-data-stored)

---

## What you need

- a computer with Windows 10 or 11 (64-bit);
- an internet connection;
- a phone with the Steam app;
- about 5 GB of free space.

## Installation

### Option 1. Ready-made installer

Open the [Releases](https://github.com/GOATHAMDAO/Casemove/releases) section of the project page. If it has a file named `Casemove-Setup.exe`, download it and double-click it. That is all.

Windows may show a blue warning window because the app has no paid digital signature. If you downloaded the file from this page, click **More info** → **Run anyway**.

If there is no installer there, use option 2.

### Option 2. Run it from a folder

You do this once. It takes 10–15 minutes.

**Step 1. Download Casemove**

1. Open the [project page](https://github.com/GOATHAMDAO/Casemove).
2. Click the green **Code** button, then **Download ZIP**.
3. Find the file in your Downloads folder.
4. Right-click it → **Extract All…** → **Extract**.

The app cannot run from inside the archive, so always extract it first.

**Step 2. Install Node.js**

This is a free program that Casemove needs in order to start.

1. Open [nodejs.org](https://nodejs.org/).
2. Download the version marked **LTS**.
3. Open the downloaded file and keep clicking **Next** without changing anything. Click **Finish** at the end.

**Step 3. Prepare the folder**

1. Open the extracted folder. It should contain a file named `Start-Casemove-Dev.bat`.
2. Right-click an empty area and choose **Open in Terminal**. A window for typing text appears.
3. Copy this line into it and press Enter:

```
npm ci
```

4. Wait a few minutes. A lot of text on the screen is normal.
5. When the text stops and the folder path appears again, close the window.

If you see an error, type `npm install` and wait again.

**Step 4. Start the app**

Double-click `Start-Casemove-Dev.bat`. The first start can take 1–3 minutes. Keep the black window open while you use the app.

Next time you only need step 4.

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

**It says "Node.js is not installed".** Install Node.js (step 2) and restart the computer.

**It says "Dependencies are missing".** Repeat step 3.

**The app window does not open.** Check that you extracted the archive, and wait 3 minutes. If that does not help, open the folder in Terminal, type `npm run start` and read the error.

**Storage Units take long to load.** They are read one at a time, and large ones need time. Keep the app open. If an error appears, click the round arrow.

**No connection to CS2.** Close CS2 on every computer that uses this account and click **Retry connection**.

**It asks me to sign in again.** A saved sign-in expires after a while. Scan the QR code again.

**I cannot find the Excel file.** It is in your Downloads folder. Its name starts with `casemove-inventory-report`.

**An item cannot be sent in a trade.** It probably has a trade hold or is inside a Storage Unit. Take it out with **Transfer | From** first.

## How to update

- **If you used the installer:** download the new `Casemove-Setup.exe` and open it.
- **If you run it from a folder:** download the new ZIP, extract it to a new folder and repeat steps 3 and 4.

Your saved accounts and settings stay in place, because they are kept separately from the app.

---

## About

Casemove was created by [Nombers](https://github.com/nombersDev/casemove). This is a modified version of that app. It is free and licensed under [GPL-3.0](LICENSE), without any warranty. Casemove is not affiliated with Valve or Steam.

For developers: [how to build the installer](BUILD-WINDOWS.md).
