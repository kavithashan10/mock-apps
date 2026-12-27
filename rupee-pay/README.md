# ₹ Pay Prototype (desktop)

This is a Google Pay look-alike for laptop demos. Everything in it is fake: no real money moves, and there is no backend.

## Run it
```bash
cd rupee-pay
npm install
npm run dev
```
Then open http://localhost:5173 in Chrome. Press F11 for full screen during a demo.

## Open without a server
Double-click `₹ Pay Prototype.html` in the `mock apps built` folder. It's the whole app in one file.
After you change the code, rebuild that file:
```bash
npm run build:file
```

## Demo script
1. **Home:** click **Add bank account** and pick any bank.
2. **People â†’ Meera Nair:** click **Pay** on her request. Click **Pay â‚¹345**, enter any 6 digits on the UPI PIN pad, then confirm.
3. You'll see the success screen. The payment then shows up in the chat and in **Transaction history**.
4. **Scan QR:** pick a demo QR code to simulate a merchant payment.
5. **You â†’ Reset demo data** puts everything back to the starting state.

## Where things live
- `DESIGN.md`: colours, type and layout rules
- `src/data/mock.js`: fake people, banks and transactions
- `src/state/AppState.jsx`: app state (saved in the browser)
- `src/screens/`: one file per page
- `src/screens/Lab.jsx`: placeholder for the project's own features
