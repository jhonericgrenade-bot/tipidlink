# TipidLink Mobile (Expo)

This is the React Native / Expo version of TipidLink for the F1 Navigation laboratory exercise.

## Run it on an Android phone

1. Install **Expo Go** from Google Play on the phone.
2. Connect the laptop and phone to the same Wi-Fi network.
3. In this `mobile` folder, run:

   ```bash
   npm start
   ```

4. Scan the QR code printed in the terminal using Expo Go.

If the QR code cannot connect through Wi-Fi, use:

```bash
npx expo start --tunnel
```

## Screens for the laboratory exercise

- TipidLink Dashboard
- Transactions
- Transaction Details (receives the selected transaction object as a navigation parameter)
- Monthly Budgets
- Household Bills
- Savings Goals

## F2: Networking and local storage

- **Live Currency Rates** uses `fetch()` with the public ExchangeRate-API PHP endpoint.
- The screen shows a loading indicator, a refresh button, and an error message. If the network is unavailable, it displays its last locally saved exchange-rate cache instead.
- Transactions use `AsyncStorage`: add a sample expense, open a record to edit its title or notes, or delete it. The change remains after the app is closed and reopened.

Tap any transaction to open the matching Transaction Details screen. Use the native header back button or **Back to Transactions** button to return.
