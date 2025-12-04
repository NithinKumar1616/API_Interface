# 🚀 API Testing Studio

A modern, user-friendly API testing application that transforms curl commands into button-based execution interfaces. Simply paste your curl commands, and the app creates interactive forms with execute buttons - no more manual curl editing!

## ✨ Features

### 🎯 Core Workflow
1. **Add Curl Commands**: Paste your curl commands in the input section
2. **Automatic Parsing**: The app automatically extracts API details (method, URL, headers, body)
3. **Variable Detection**: Identifies variables in your curl (e.g., `{token}`, `{userId}`)
4. **Button-Based Execution**: Each curl becomes a section with input fields and an execute button
5. **One-Click Execution**: Fill in the data and click the button to run the API

### 🎨 User Experience
- **No Manual Curl Editing**: Just paste and go!
- **Form-Based Inputs**: Variables from curl commands automatically become input fields
- **Visual Feedback**: See responses with formatted JSON, status codes, and timing
- **Error Prevention**: Required fields are validated before execution
- **Template Management**: Save and organize multiple curl commands

### 📊 Logging & Monitoring
- **Complete Activity Logs**: Track all API executions, errors, and operations
- **Filterable Logs**: Filter by type (requests, responses, errors, info)
- **Export Logs**: Export logs as JSON for analysis
- **Real-Time Updates**: Logs update as you use the application
- **Persistent Storage**: All data saved to localStorage

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The production build will be in the `dist` directory.

## 📖 Usage Guide

### Step 1: Add a Curl Command

1. In the **"Add Curl Command"** section at the top:
   - Enter a **Template Name** (e.g., "Create User API")
   - Optionally add a description
   - Paste your curl command in the textarea

2. Click **"Parse & Create Template"**

**Example curl command:**
```bash
curl -X POST "https://api.example.com/users" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{"name": "{userName}", "email": "{email}"}'
```

### Step 2: Use Variables

Use `{variableName}` in your curl command to create input fields:

- **In URLs**: `https://api.example.com/users/{userId}`
- **In Headers**: `-H "Authorization: Bearer {token}"`
- **In Body**: `-d '{"id": "{userId}", "name": "{userName}"}'`
- **In Query Params**: `https://api.example.com/search?q={searchTerm}`

### Step 3: Execute APIs

1. Scroll down to see your **API Execution Sections**
2. Each section represents one curl command you added
3. Fill in the input fields (these correspond to your `{variables}`)
4. Click **"Execute API"** button
5. View the response in the right panel

### Step 4: View Responses

- Responses appear in the **Response** panel on the right
- See formatted JSON response body
- Check response headers
- View status code, status text, and execution time

### Managing Templates

- **Delete Template**: Click the 🗑️ icon on any template section
- **Clear Form**: Click "Clear" to reset all input fields in a section

### Activity Logs

- Click on the **Activity Logs** panel at the bottom to expand/collapse
- Use the filter dropdown to filter by log type
- Click **💾** to export logs as JSON
- Click **🗑️** to clear all logs

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Layout.tsx      # Main layout wrapper
│   ├── CurlInput.tsx   # Curl command input section
│   ├── ButtonSection.tsx # Button-based execution sections
│   ├── ResponseViewer.tsx # Response display component
│   └── LogsViewer.tsx  # Activity logs viewer
├── services/           # Business logic services
│   ├── curlParser.ts   # Parse curl commands and extract variables
│   ├── templateService.ts # Template management
│   ├── apiService.ts   # API request execution
│   └── logger.ts       # Logging service
├── types/              # TypeScript type definitions
│   └── index.ts        # Shared types and interfaces
├── App.tsx             # Main application component
└── main.tsx            # Application entry point
```

## 🛠️ Technologies Used

- **React 19**: UI framework
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **Axios**: HTTP client for API requests
- **date-fns**: Date formatting utilities

## 💾 Data Storage

All data (templates, logs) are stored in the browser's localStorage. This means:
- Data persists across browser sessions
- Data is specific to each browser/device
- No backend server required

## 🎨 Design Philosophy

The application is designed with a focus on:
- **Simplicity**: Paste curl → Get buttons → Execute
- **Error Prevention**: Form validation ensures all required fields are filled
- **Visual Clarity**: Color-coded status indicators and organized layouts
- **Efficiency**: One-click execution with saved templates
- **Transparency**: Comprehensive logging of all activities
- **Modern Aesthetics**: Futuristic dark theme with smooth animations

## 📝 Example Workflow

1. **Add Curl:**
   ```
   curl -X POST "https://api.example.com/users" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer {apiToken}" \
     -d '{"name": "{userName}", "email": "{userEmail}"}'
   ```

2. **Template Created:** The app creates a section with 3 input fields:
   - `apiToken`
   - `userName`
   - `userEmail`

3. **Fill & Execute:**
   - Enter: `apiToken = "abc123"`
   - Enter: `userName = "John Doe"`
   - Enter: `userEmail = "john@example.com"`
   - Click **"Execute API"**

4. **View Response:** See the API response in the right panel

## 🔒 Security Notes

- API requests are executed directly from the browser
- Be cautious when testing APIs with sensitive data
- Headers and request bodies are stored in localStorage (plain text)
- Consider the security implications for your use case

## 📝 License

This project is open source and available for use.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ for streamlined API operations
