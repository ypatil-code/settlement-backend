# Deploy Settlement API & Use in React Native

## Free & secure hosts (HTTPS by default)

| Host      | Free tier        | HTTPS/TLS | Best for              |
|-----------|------------------|-----------|------------------------|
| **Render**| 750 hrs/month    | Yes       | Easiest, no card       |
| **Fly.io**| Free allowance   | Yes       | Global, Docker         |
| **Railway** | Trial then paid | Yes       | Quick deploy, then paid |

**Recommended:** **Render** — free, secure (managed TLS), no credit card. Service sleeps after ~15 min idle; first request may be slow.

---

## Deploy on Render (step-by-step)

1. **Push your code to GitHub**  
   Commit and push this `backend` folder (or the repo that contains it).

2. **Sign up / log in**  
   Go to [render.com](https://render.com) and sign in with GitHub.

3. **Create a Web Service**  
   Dashboard → **New +** → **Web Service**.

4. **Connect the repo**  
   Select your GitHub repo. If the backend is in a subfolder, set **Root Directory** to `backend`.

5. **Configure the service**
   - **Name:** e.g. `settlement-api`
   - **Runtime:** Node
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Instance type:** Free

6. **Deploy**  
   Click **Create Web Service**. Render will build and start your app.

7. **Your API URL**  
   After deploy, use the URL Render gives you, e.g.:
   ```
   https://settlement-api.onrender.com
   ```
   - Health: `https://YOUR-URL/`
   - Settlements: `https://YOUR-URL/settlements`

**Note:** Free tier spins down after ~15 min idle; the first request after that may take 30–60 seconds.

---

## 1. Other options (Railway)

1. Push this backend folder to GitHub (if not already).
2. Go to [railway.app](https://railway.app) → **Start a New Project** → **Deploy from GitHub**.
3. Select your repo and set **Root Directory** to `backend` (or the folder that has `server.js`).
4. **Settings** → **Generate Domain**. Your app: `https://your-app-name.up.railway.app`

---

## 2. Test the deployed API

- Health: `https://YOUR-DEPLOYED-URL/`
- Settlements: `https://YOUR-DEPLOYED-URL/settlements`

Example:
```bash
curl https://your-app-name.onrender.com/settlements
```

---

## 3. Use in React Native

### Step 1: Store the API base URL

Create a config file (e.g. `src/config.js` or use env):

```javascript
// src/config.js
export const API_BASE_URL = __DEV__
  ? 'http://localhost:3000'           // or your machine IP for device: 'http://192.168.1.5:3000'
  : 'https://your-app-name.onrender.com';  // production – replace with your deployed URL
```

Or with **react-native-dotenv** / **expo env**:

```bash
# .env
API_BASE_URL=https://your-app-name.onrender.com
```

### Step 2: Fetch settlements in your app

```javascript
// src/api/settlements.js
const API_BASE = process.env.API_BASE_URL || 'https://your-app-name.onrender.com';

export async function getSettlements() {
  const res = await fetch(`${API_BASE}/settlements`);
  if (!res.ok) throw new Error('Failed to fetch settlements');
  return res.json();
}
```

### Step 3: Use in a screen

```javascript
// In any screen or hook
import { useEffect, useState } from 'react';
import { getSettlements } from './src/api/settlements';

function SettlementList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getSettlements()
      .then(setList)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Text>Loading...</Text>;
  if (error) return <Text>Error: {error.message}</Text>;
  return (
    <FlatList
      data={list}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => Linking.openURL(item.link)}>
          <Text>{item.title}</Text>
        </TouchableOpacity>
      )}
    />
  );
}
```

### Step 4: Device / emulator and localhost

- **iOS Simulator:** `http://localhost:3000` works.
- **Android Emulator:** use `http://10.0.2.2:3000` for your machine.
- **Physical device:** use your computer’s IP, e.g. `http://192.168.1.5:3000`, or use the **deployed URL** so it works everywhere.

**Easiest:** Deploy once and use the same **deployed API URL** in both dev and production so it works on all devices without changing IPs.
