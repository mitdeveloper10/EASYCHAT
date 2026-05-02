# EASYCHAT 💬

EASYCHAT is a professional, real-time secure messaging platform built with Node.js and Socket.io. It allows users to create private, invite-only chat rooms, ensuring that conversations remain isolated and secure.

## 🚀 Features

- **Real-Time Messaging**: Lightning-fast, bi-directional communication powered by Socket.io.
- **Private Rooms**: Generate secure 6-digit invite codes to chat exclusively with friends or colleagues.
- **Room Ownership**: Advanced backend validation ensures that room creators cannot accidentally lock themselves out; users can access their active rooms via the "My Created Rooms" dashboard.
- **Secure Authentication**: Robust user signup and login system using `bcrypt` for password hashing and `express-session` for secure session management.
- **Premium UI/UX**: Fully responsive, sleek, and modern interface with a curated aesthetic color palette (Navy, Dark Brown, Taupe, and Beige).
- **Persistent Message History**: All messages are safely stored and retrieved from a MySQL database, scoped strictly to their respective room codes.

## 🛠️ Technology Stack

- **Frontend**: HTML5, Vanilla CSS, jQuery
- **Backend**: Node.js, Express.js
- **WebSockets**: Socket.io
- **Database**: MySQL (using `mysql2/promise`)
- **Security**: `bcrypt` (password hashing), `express-session`

## ⚙️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mitdeveloper10/EASYCHAT.git
   cd EASYCHAT
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Database Setup (MySQL):**
   - Ensure you have MySQL running (via XAMPP, WAMP, or standalone).
   - Create a database named `project`.
   - Import or run the provided `init.sql` script to create the necessary `signup`, `rooms`, and `messages` tables.

4. **Start the Server:**
   ```bash
   node server.js
   ```

5. **Access the App:**
   Open your browser and navigate to `http://localhost:3000`.

## 🤝 Usage

1. Start by creating an account on the **Let's Chat** page.
2. Once logged in, you will be taken to the **Lobby Dashboard**.
3. **To Host a Chat:** Click "Create a New Room" to generate a 6-digit code. Share this code with the person you want to chat with.
4. **To Join a Chat:** Paste an invite code into the "Join an Existing Room" input.
5. All your created rooms are saved and can be quickly accessed under the "My Created Rooms" section at any time.

---
*Developed by Mit*
