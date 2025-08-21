# Online Poll System 🗳️

A modern, real-time polling application built with React, Redux Toolkit, and TypeScript. This capstone project for the ProDev Frontend Engineering Program demonstrates professional-level frontend development with real API integration, comprehensive error handling, and excellent user experience.

## 🌟 Features

### Core Functionality
- **Real-time Polling**: Vote and see results update instantly
- **Live API Integration**: Connected to [ALX Project Nexus API](https://alx-project-nexus-vcfl.onrender.com/api/docs/)
- **Optimistic Updates**: Immediate UI feedback with server synchronization
- **Auto-refresh**: Results update automatically every 30 seconds
- **Comprehensive Error Handling**: Graceful fallbacks and retry mechanisms

### User Experience
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Visual Feedback**: Loading states, success messages, and error indicators
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support
- **Offline Support**: Graceful degradation when API is unavailable
- **Dark Mode**: Automatic dark theme support

### Technical Excellence
- **TypeScript**: Full type safety and IntelliSense support
- **Redux Toolkit**: Predictable state management with RTK Query patterns
- **Performance Optimization**: React.memo, useCallback, and efficient re-renders
- **Testing Ready**: Comprehensive test setup with Jest and React Testing Library
- **Production Ready**: Environment configuration and error boundaries

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/online-poll-system.git
   cd online-poll-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment** (optional)
   ```bash
   cp .env.example .env
   # Edit .env with your preferred settings
   ```

4. **Start development server**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📦 Tech Stack

### Frontend
- **React 19** - UI library with latest features
- **Redux Toolkit** - State management
- **TypeScript** - Type safety and developer experience
- **CSS3** - Modern styling with flexbox/grid and animations

### Development
- **Create React App** - Development toolchain
- **Jest** - Unit testing framework
- **React Testing Library** - Component testing utilities
- **ESLint** - Code linting and quality

### API Integration
- **Fetch API** - HTTP client with proper error handling
- **Custom hooks** - Reusable API logic
- **Error boundaries** - Graceful error recovery

## 🏗️ Project Structure

```
online-poll-system/
├── public/                 # Static assets
├── src/
│   ├── app/               # Redux store configuration
│   │   ├── store.ts       # Store setup
│   │   └── hooks.ts       # Typed hooks
│   ├── components/        # React components
│   │   ├── Poll.tsx       # Main poll component
│   │   ├── PollOptions.tsx # Voting interface
│   │   ├── PollResults.tsx # Results display
│   │   └── Poll.css       # Component styles
│   ├── features/          # Feature-based modules
│   │   └── poll/          # Poll feature
│   │       └── pollSlice.ts # Redux slice
│   ├── api.ts             # API integration
│   ├── App.tsx            # Main app component
│   ├── index.tsx          # App entry point
│   └── index.css          # Global styles
├── .env.example           # Environment template
├── package.json           # Dependencies
└── README.md             # This file
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```bash
# API Configuration
REACT_APP_API_BASE_URL=https://alx-project-nexus-vcfl.onrender.com/api
REACT_APP_API_TIMEOUT=10000

# App Configuration  
REACT_APP_NAME=Online Poll System
REACT_APP_VERSION=1.0.0
REACT_APP_ENVIRONMENT=production

# Feature Flags
REACT_APP_ENABLE_AUTO_REFRESH=true
REACT_APP_REFRESH_INTERVAL=30000
REACT_APP_ENABLE_API_HEALTH_CHECK=true

# Debug Settings (development only)
REACT_APP_DEBUG_API=false
REACT_APP_DEBUG_REDUX=false
```

### API Endpoints

The application integrates with the following API endpoints:

- `GET /polls` - Fetch available polls
- `GET /polls/:id` - Fetch specific poll
- `POST /votes` - Submit a vote
- `POST /polls/:id/vote` - Alternative vote endpoint
- `GET /polls/:id/results` - Get poll results
- `GET /health` - API health check

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch
```

### Test Structure
- **Unit tests**: Individual component and function testing
- **Integration tests**: API integration and state management
- **Accessibility tests**: Screen reader and keyboard navigation
- **Performance tests**: Render time and memory usage

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Various Platforms

#### Netlify
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `build`
4. Add environment variables in Netlify dashboard

#### Vercel
1. Import project from GitHub
2. Configure build settings (auto-detected)
3. Add environment variables in Vercel dashboard

#### Traditional Hosting
1. Run `npm run build`
2. Upload `build/` folder contents to your web server
3. Configure server to serve `index.html` for all routes

## 🔍 API Integration Details

### Error Handling Strategy
- **Network errors**: Automatic retry with exponential backoff
- **Server errors**: User-friendly error messages with retry options
- **Timeout handling**: Configurable request timeouts
- **Offline support**: Graceful degradation and status indicators

### State Management
- **Optimistic updates**: Immediate UI feedback for better UX
- **Cache management**: Efficient data fetching and storage
- **Real-time sync**: Auto-refresh to keep data current
- **Error recovery**: Automatic state cleanup and recovery

### Performance Optimizations
- **Request deduplication**: Prevent duplicate API calls
- **Lazy loading**: Load components and data on demand
- **Memoization**: Optimize renders with React.memo and useMemo
- **Bundle splitting**: Efficient code loading

## 📱 Features Showcase

### Real-time Voting
- Click any option to cast your vote
- See immediate visual feedback
- Watch results update across all users
- Voting history preserved per session

### Dynamic Results
- **Live updates**: Results refresh automatically
- **Visual progress bars**: Animated vote percentages
- **Vote counts**: Detailed statistics for each option
- **Winner highlighting**: Visual emphasis on leading option

### Responsive Design
- **Mobile-first**: Optimized for touch interfaces
- **Tablet support**: Comfortable viewing on medium screens  
- **Desktop experience**: Full-featured interface
- **Cross-browser**: Works on all modern browsers

## 🛠️ Customization

### Styling
- Modify `src/components/Poll.css` for component styles
- Update `src/index.css` for global styles
- Customize color scheme in CSS custom properties
- Add animations and transitions as needed

### API Integration
- Update `src/api.ts` to modify endpoint structure
- Configure retry logic and timeout values
- Add new API methods as needed
- Implement authentication if required

### Features
- Add user authentication system
- Implement poll creation interface
- Add multiple poll support
- Include comment system
- Add sharing functionality

## 🐛 Troubleshooting

### Common Issues

#### API Connection Problems
```bash
# Check API status
curl https://alx-project-nexus-vcfl.onrender.com/api/health

# Verify environment variables
echo $REACT_APP_API_BASE_URL
```

#### Build Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear React scripts cache
npm start -- --reset-cache
```

#### CORS Issues
- Verify API allows your domain
- Check API documentation for CORS settings
- Use proxy in development if needed

### Getting Help
1. Check the [API documentation](https://alx-project-nexus-vcfl.onrender.com/api/docs/)
2. Review browser console for errors
3. Check network tab for failed requests
4. Verify environment configuration

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes with proper tests
4. Commit using conventional commits: `git commit -m "feat: add amazing feature"`
5. Push to your branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

### Code Standards
- Follow TypeScript best practices
- Use meaningful component and variable names
- Add proper error handling
- Include unit tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **ProDev Frontend Engineering Program** - For the excellent curriculum
- **ALX Project Nexus** - For providing the polling API
- **React Community** - For the amazing ecosystem
- **Redux Toolkit Team** - For simplifying state management
- **Open Source Contributors** - For the tools and libraries used

## 📞 Support

For questions, issues, or contributions:

- **GitHub Issues**: [Report bugs or request features](https://github.com/bylukeo/alx-project-nexus/issues)
- **Email**: bylukeo@gmail.com
- **Documentation**: [API Docs](https://alx-project-nexus-vcfl.onrender.com/api/docs/)

---

**Built with ❤️ for the ProDev Frontend Engineering Program**