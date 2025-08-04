<div align="center">
    <img src="./assets/extension-icon.png" width="50" />

<h1>
        Roblox Account Manager
</h1>

Raycast Extension for managing multiple Roblox accounts and opening multiple instances

<p>
    <a href="https://github.com/raycast/extensions/blob/master/LICENSE">
        <img src="https://img.shields.io/badge/license-MIT-blue.svg"
            alt="raycast-extensions is released under the MIT license." />
    </a>
    <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs welcome!" />
    <a href="https://x.com/intent/follow?screen_name=iamEvanYT">
        <img src="https://img.shields.io/twitter/follow/iamEvanYT.svg?label=Follow%20@iamEvanYT"
            alt="Follow @iamEvanYT" />
    </a>
    </a>
</p>
</div>

## Information

This extension manages multiple Roblox accounts and allows you to quickly switch between them. It securely stores your account cookies locally and automatically fetches profile information including usernames, display names, and profile pictures.

## Features

### Account Management

- **Add Accounts**: Easily add Roblox accounts by pasting your `.ROBLOSECURITY` cookie
- **Auto-Fetch Profile Info**: Username, display name, and profile picture are automatically retrieved
- **Secure Local Storage**: All account data is stored locally and securely on your device
- **Duplicate Prevention**: Prevents adding the same account multiple times

### Account Operations

- **List All Accounts**: View all your connected Roblox accounts with profile pictures and last used timestamps
- **Switch Accounts**: Quickly open Roblox with any of your saved accounts
- **Edit Account Details**: Modify account information as needed
- **Delete Accounts**: Remove accounts you no longer need
- **Copy Account Info**: Copy account details to clipboard for easy sharing

### Smart Account Switching

- **Direct App Launch**: Opens Roblox directly using authentication tickets
- **Usage Tracking**: Tracks when each account was last used
- **Smart Sorting**: Accounts are sorted by last used (most recent first)
- **Search Functionality**: Quickly find accounts using the search bar

## Commands

### Add Account

Add a new Roblox account to your collection by providing your `.ROBLOSECURITY` cookie.

### List Accounts

View and manage all your saved Roblox accounts with options to edit, delete, or launch Roblox.

### Switch Account

Quick access to open Roblox with any of your saved accounts - perfect for switching between multiple accounts.

## How to Get Your Roblox Cookie

1. Log into Roblox in your browser
2. Open Developer Tools (F12)
3. Go to Application > Cookies > https://www.roblox.com
4. Find and copy the `.ROBLOSECURITY` value

⚠️ **Security Note**: Your cookies are stored locally and securely. Never share your Roblox cookie with anyone else.

## Requirements

- macOS
- [Raycast](https://raycast.com/)
- Roblox app (for direct launching)

## Installation

1. Install [Raycast](https://raycast.com/) if you haven't already
2. Add this extension to your Raycast
3. Use the "Add Account" command to get started
