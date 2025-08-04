# Roblox Account Manager

A Raycast extension that manages multiple Roblox accounts and lets you open multiple Roblox instances at one time.

## Features

- **Add Account**: Easily add Roblox accounts by pasting your cookie - username and profile info are fetched automatically
- **List Accounts**: View all your connected Roblox accounts with profile pictures and last used timestamps
- **Open Instance**: Quickly open Roblox with a specific account (prioritizes Roblox app, falls back to browser)

## Commands

### Add Account

- Simply paste your Roblox `.ROBLOSECURITY` cookie
- The extension automatically fetches your username, display name, and profile picture
- Validates cookie format and prevents duplicate accounts

### List Accounts

- Shows all your saved accounts with profile pictures
- Displays last used timestamps
- Allows you to edit, delete, or open Roblox with each account
- Copy account information to clipboard

### Open Instance

- Quick access to open Roblox with any of your accounts
- Multiple options: Home, Studio, Games, Profile, Inventory, Catalog
- Prioritizes opening the Roblox app, falls back to browser if needed
- Tracks usage timestamps

## How to Get Your Roblox Cookie

1. Log into Roblox in your browser
2. Open Developer Tools (F12)
3. Go to Application > Cookies > https://www.roblox.com
4. Find and copy the `.ROBLOSECURITY` value

⚠️ **Security Note**: Your cookies are stored locally and securely. Never share your Roblox cookie with anyone else.

## Installation

This extension is designed for [Raycast](https://raycast.com/). Install Raycast first, then add this extension.

## Requirements

- macOS
- Raycast
- Roblox app (optional, will use browser as fallback)

## Development

```bash
# Install dependencies
npm install

# Start development mode
npm run dev

# Build for production
npm run build

# Lint code
npm run lint
```
