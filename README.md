# Online Poll System

---

## 🚀 Project Overview

**Online Poll System** is a modern, single-page web application that allows users to participate in polls and view real-time results. Built with React and TypeScript, the app demonstrates best practices in frontend engineering, including state management, API integration, and responsive design. This project serves as a capstone for the ProDev Frontend Engineering Program.

---

## 🖥️ Features

- **Live Polling:** Vote for your favorite option and see results update instantly.
- **Dynamic UI:** Responsive, clean interface for desktop and mobile.
- **API Integration:** Fetch poll questions and submit votes via REST API.
- **State Management:** Uses Redux Toolkit for predictable state updates.
- **TypeScript:** Ensures type safety and code reliability.

---

## 📦 Tech Stack

- **React** (with Hooks)
- **Redux Toolkit**
- **TypeScript**
- **CSS Modules**
- **Jest** (for testing)

---

## 📂 Project Structure

```
my-poll-app/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── app/
│   │   └── store.ts
│   ├── components/
│   │   ├── Poll.tsx
│   │   ├── PollOptions.tsx
│   │   └── PollResults.tsx
│   ├── features/
│   │   └── poll/
│   │       └── pollSlice.ts
│   ├── api.ts
│   ├── App.tsx
│   ├── index.tsx
│   └── App.test.tsx
└── README.md
```

---

## ⚙️ Getting Started

1. **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/online-poll-system.git
    cd online-poll-system
    ```

2. **Install dependencies:**
    ```bash
    npm install
    ```

3. **Start the development server:**
    ```bash
    npm start
    ```
    The app will open at [http://localhost:3000](http://localhost:3000).

---

## 📝 Usage

- Select your preferred option in the poll.
- Submit your vote.
- Instantly view updated poll results.

---

## 🧪 Running Tests

To run unit tests:
```bash
npm test
```

---

## 🛠️ Customization

- To change the poll question or options, edit `src/features/poll/pollSlice.ts` or update your backend API.
- For styling, modify CSS in `src/components/Poll.css`.

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## 📄 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgements

- ProDev Frontend Engineering Program
- React, Redux Toolkit, TypeScript communities