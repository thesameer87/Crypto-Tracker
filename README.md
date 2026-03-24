# 🪙 Crypto Tracker

A full-stack cryptocurrency tracking web application built with React and Material UI. Track live prices, analyze market trends, get AI-powered price predictions, and execute trades through an integrated wallet system.

---

## 🚀 Features

- 📈 **Live Crypto Prices** — Real-time prices for 100+ cryptocurrencies via CoinGecko API
- 📊 **Interactive Charts** — Historical price charts with customizable time ranges (1D, 30D, 3M, 1Y)
- 🤖 **AI Price Predictions** — Machine learning-based price predictions with buy/sell signals
- 💼 **Wallet Integration** — Connect crypto wallets and execute buy/sell trades
- 🔍 **Search & Filter** — Search coins by name or symbol
- 💱 **Multi-Currency** — Switch between USD and INR
- 🎨 **Dark Theme** — Sleek dark UI with gold accents and glassmorphism effects

---

## 🛠️ Tech Stack

**Frontend:**
- React 18
- Material UI (MUI v5)
- Chart.js + react-chartjs-2
- React Router v6
- Axios
- React Alice Carousel

**Backend:**
- Python (Flask) — AI prediction server on `localhost:5000`
- Custom Wallet API

**APIs:**
- CoinGecko API — Live crypto data

---

## 📦 Installation

### Prerequisites
- Node.js v16+
- npm or yarn
- Python 3.8+ (for prediction server)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/crypto-tracker.git
cd crypto-tracker
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up CoinGecko API key
Get a free API key from [coingecko.com/en/api](https://www.coingecko.com/en/api)

In `src/config/api.js`, add your key:
```javascript
const API_KEY = "YOUR_COINGECKO_API_KEY";
```

### 4. Start the React app
```bash
npm start
```

App runs on [http://localhost:3000](http://localhost:3000)

### 5. Start the prediction server (optional)
```bash
cd prediction-server
pip install -r requirements.txt
python app.py
```
Prediction server runs on [http://localhost:5000](http://localhost:5000)

---

## 📁 Project Structure

```
crypto-tracker/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Banner/
│   │   │   ├── Banner.js          # Hero section
│   │   │   └── Carousel.js        # Trending coins ticker
│   │   ├── CoinInfo.js            # Price chart
│   │   ├── CoinsTable.js          # Main coins table
│   │   ├── Header.js              # Navigation bar
│   │   ├── SelectButton.js        # Chart time range buttons
│   │   └── Wallet.js              # Wallet component
│   ├── config/
│   │   ├── api.js                 # CoinGecko API endpoints
│   │   ├── data.js                # Static data (chart days)
│   │   └── walletApi.js           # Wallet API config
│   ├── Pages/
│   │   ├── HomePage.js            # Home page
│   │   └── CoinPage.js            # Individual coin page
│   ├── CryptoContext.js           # Global currency context
│   ├── App.js                     # Root component + routing
│   └── index.js                   # Entry point
├── package.json
└── README.md
```

---

## 🔧 Environment Variables

Create a `.env` file in the root directory:
```env
REACT_APP_COINGECKO_API_KEY=your_api_key_here
```

> ⚠️ Never commit your `.env` file. It is already in `.gitignore`.

---

## 📱 Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Live prices table + trending carousel |
| Coin Detail | `/coins/:id` | Chart, prediction, trading |

---

## 💡 Usage

1. **Browse coins** — View all coins sorted by market cap on the home page
2. **Search** — Type in the search box to filter coins
3. **View details** — Click any coin to see its chart and prediction
4. **Change currency** — Use the dropdown in the header to switch USD/INR
5. **Trade** — Select a wallet and enter an amount to buy or sell

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m "Add your feature"`
4. Push to branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgements

- [CoinGecko](https://www.coingecko.com) for the free crypto API  
- [Material UI](https://mui.com) for the component library  
- [Chart.js](https://www.chartjs.org) for the charting library  
- [Roadside Coder (Piyush Agarwal)](https://www.youtube.com/channel/UCIPZVAwDGa-A4ZJxCBvXRuQ) for the tutorial and guidance.  