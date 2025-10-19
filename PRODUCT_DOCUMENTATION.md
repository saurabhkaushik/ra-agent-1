# RA Agent - Product Documentation

## 🎯 Product Overview

**RA Agent** is an AI-powered recruitment platform that revolutionizes candidate-job matching through semantic understanding and intelligent assessment capabilities. Built with modern web technologies and powered by Google Gemini AI, it provides recruiters with a comprehensive suite of tools for finding, screening, and evaluating candidates.

## 🌟 Key Features

### 1. **Intelligent Job-Candidate Matching**
- **Semantic Understanding**: Uses AI embeddings to understand job requirements and candidate profiles beyond keyword matching
- **Multi-Factor Scoring**: Combines semantic similarity (60%), keyword overlap (25%), and experience matching (15%)
- **Real-time Results**: Fast vector similarity search with sub-second response times
- **AI Explanations**: Natural language explanations for why candidates match specific roles

### 2. **Advanced Candidate Management**
- **Multiple Upload Methods**:
  - Manual profile entry
  - PDF resume upload with AI text extraction
  - LinkedIn/GitHub profile URL scraping
  - Automatic file storage and semantic indexing
- **Vector Database Storage**: All candidates stored as searchable embeddings
- **Mock Data Included**: 30 diverse candidate profiles for immediate testing

### 3. **AI-Powered Screening & Assessment**
- **Candidate Screening**: Generate 10 tailored screening questions based on job requirements and candidate profiles
- **Voice-Enabled Assessment**: Record answers using browser speech-to-text API
- **AI Evaluation**: Automated scoring and feedback for candidate responses
- **Comprehensive Reports**: Detailed assessment reports with scores, strengths, and recommendations

### 4. **Interactive Chat with Profiles**
- **RAG-Powered Chat**: Ask questions about candidates using natural language
- **Context-Aware Responses**: AI responses based on relevant candidate information
- **Vector Search Integration**: Automatically finds relevant candidates for each query

### 5. **Secure Authentication & User Management**
- **OAuth 2.0 Integration**: Sign in with Google or LinkedIn
- **JWT Token Management**: Secure session handling with automatic token validation
- **Role-Based Access Control**: Recruiter, Manager, and Admin roles
- **Activity Logging**: Comprehensive audit trail of all user actions
- **Admin Dashboard**: User management and system monitoring

### 6. **Modern User Experience**
- **Dark Theme**: Cursor-inspired dark theme for comfortable viewing
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Dashboard**: Live statistics and system health monitoring
- **Intuitive Navigation**: Clean, organized interface with role-based menus

## 🏗️ Technical Architecture

### Backend Stack
- **Framework**: FastAPI (Python 3.9+)
- **AI/ML**: Google Gemini (text-embedding-004, gemini-2.0-flash-exp)
- **Vector Database**: ChromaDB for semantic search
- **Authentication**: JWT tokens with OAuth 2.0
- **Database**: SQLite/PostgreSQL for user management and activity logs
- **Security**: Bcrypt password hashing, CORS protection

### Frontend Stack
- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS with custom dark theme
- **UI Components**: Shadcn UI component library
- **State Management**: Zustand for global state
- **HTTP Client**: Axios with interceptors
- **Build Tool**: Vite for fast development and building

### Cloud Infrastructure
- **Deployment**: Google Cloud Run (containerized)
- **Container Registry**: Google Artifact Registry
- **CI/CD**: Google Cloud Build
- **Scaling**: Automatic scaling based on demand
- **Security**: HTTPS, environment variable management

## 📊 User Roles & Permissions

### Recruiter
- **Access**: Job matching, candidate screening, assessment, chat with profiles
- **Capabilities**: 
  - Find and rank candidates for job postings
  - Generate screening questions
  - Conduct candidate assessments
  - Chat with candidate profiles
  - View personal activity logs

### Manager
- **Access**: All recruiter capabilities plus team oversight
- **Capabilities**:
  - All recruiter features
  - View team activity and performance
  - Access to advanced analytics

### Admin
- **Access**: Full system administration
- **Capabilities**:
  - All manager features
  - User management (create, edit, delete users)
  - System-wide activity monitoring
  - User role management
  - System health monitoring

## 🔄 User Workflows

### 1. Job Matching Workflow
1. **Login** → Navigate to "Job Matching"
2. **Enter Job Description** → Minimum 50 characters
3. **Find Matches** → AI ranks candidates by relevance
4. **Review Results** → See ranked list with scores
5. **Get Explanations** → Click "Explain" for AI-generated insights
6. **Screen Candidates** → Generate screening questions
7. **Take Action** → Contact or assess candidates

### 2. Candidate Assessment Workflow
1. **Navigate to Assessment** → Select "Candidate Assessment"
2. **Choose Candidate** → Pick from existing candidates
3. **Enter Job Description** → Define role requirements
4. **Start Assessment** → AI generates 10 tailored questions
5. **Answer Questions** → Use text input or voice recording
6. **Submit Assessment** → AI evaluates responses
7. **Review Report** → Get scores, feedback, and recommendations

### 3. Chat with Profiles Workflow
1. **Navigate to Chat** → Select "Chat with Profiles"
2. **Ask Questions** → Natural language queries about candidates
3. **Get AI Responses** → Context-aware answers with candidate references
4. **Explore Further** → Follow up with related questions
5. **Take Notes** → Use insights for decision making

### 4. Admin Management Workflow
1. **Access Admin Dashboard** → Admin-only navigation
2. **Monitor System** → View user activity and system health
3. **Manage Users** → Create, edit, or deactivate user accounts
4. **Review Activity** → Audit system usage and user actions
5. **System Maintenance** → Monitor performance and troubleshoot issues

## 🎨 User Interface Design

### Design Philosophy
- **Dark Theme**: Cursor-inspired dark theme for reduced eye strain
- **Minimalist**: Clean, uncluttered interface focusing on functionality
- **Consistent**: Unified design language across all components
- **Accessible**: High contrast, readable fonts, keyboard navigation

### Key UI Components
- **Navigation Sidebar**: Role-based menu with clear icons
- **Dashboard Cards**: Real-time statistics with visual indicators
- **Data Tables**: Sortable, filterable candidate and job listings
- **Modal Dialogs**: Contextual popups for detailed views
- **Form Controls**: Intuitive input fields with validation
- **Button States**: Clear visual feedback for user actions

## 🔒 Security & Privacy

### Authentication Security
- **OAuth 2.0**: Industry-standard authentication with Google and LinkedIn
- **JWT Tokens**: Secure, stateless session management
- **Password Hashing**: Bcrypt with salt for stored passwords
- **Session Management**: Automatic token validation and refresh

### Data Protection
- **HTTPS**: All communications encrypted in transit
- **Environment Variables**: Sensitive data stored securely
- **Input Validation**: All user inputs validated and sanitized
- **CORS Protection**: Cross-origin request security

### Privacy Features
- **Activity Logging**: Comprehensive audit trail for compliance
- **Data Retention**: Configurable data retention policies
- **User Control**: Users can view and manage their own data
- **Admin Oversight**: Administrators can monitor system usage

## 📈 Performance & Scalability

### Performance Metrics
- **Matching Speed**: < 1 second for 30 candidates
- **Embedding Generation**: 200-500ms per job description
- **Vector Search**: 50-100ms for similarity search
- **AI Responses**: 1-2 seconds for explanations and assessments

### Scalability Features
- **Vector Database**: ChromaDB scales to millions of candidates
- **Cloud Deployment**: Auto-scaling on Google Cloud Run
- **Caching**: Intelligent caching of AI responses
- **Database Optimization**: Efficient queries and indexing

### Monitoring & Analytics
- **Real-time Dashboard**: Live system statistics
- **Activity Tracking**: User behavior and system usage
- **Performance Metrics**: Response times and throughput
- **Error Monitoring**: Automatic error detection and logging

## 🚀 Deployment & Infrastructure

### Cloud Deployment
- **Platform**: Google Cloud Run
- **Containerization**: Docker containers for both frontend and backend
- **CI/CD**: Automated deployment with Google Cloud Build
- **Environment Management**: Secure environment variable handling
- **Scaling**: Automatic horizontal scaling based on demand

### Development Environment
- **Local Development**: Docker Compose for easy local setup
- **Hot Reloading**: Fast development with Vite and uvicorn
- **Environment Variables**: Easy configuration management
- **Database**: SQLite for development, PostgreSQL for production

## 🔧 Configuration & Customization

### Environment Configuration
- **API Keys**: Google Gemini API configuration
- **OAuth Settings**: Google and LinkedIn OAuth credentials
- **Database**: Database connection and configuration
- **Security**: JWT secrets and encryption settings
- **Frontend**: API endpoints and environment URLs

### Customization Options
- **Ranking Weights**: Adjust semantic, keyword, and experience weights
- **UI Theme**: Customize colors and styling
- **User Roles**: Add or modify user role permissions
- **Assessment Criteria**: Customize evaluation parameters
- **Chat Behavior**: Modify AI response patterns

## 📚 API Documentation

### Core Endpoints
- `POST /api/match` - Find matching candidates
- `GET /api/explain/{id}` - Get candidate explanations
- `POST /api/screening-questions` - Generate screening questions
- `POST /api/evaluate-assessment` - Evaluate candidate responses
- `POST /api/chat` - Chat with candidate profiles
- `GET /api/stats` - Get dashboard statistics

### Authentication Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user
- `POST /auth/logout` - User logout

### Admin Endpoints
- `GET /admin/stats` - Admin dashboard statistics
- `GET /admin/users` - List all users
- `POST /admin/users` - Create new user
- `PUT /admin/users/{id}` - Update user
- `DELETE /admin/users/{id}` - Delete user
- `GET /admin/activity` - Get activity logs

## 🎓 Getting Started

### For Recruiters
1. **Sign Up**: Create account or use OAuth login
2. **Upload Candidates**: Add candidates via manual entry, PDF upload, or URL scraping
3. **Create Job Posting**: Enter detailed job description
4. **Find Matches**: Use AI to find best candidates
5. **Screen Candidates**: Generate and use screening questions
6. **Assess Candidates**: Conduct voice-enabled assessments
7. **Chat with Profiles**: Ask questions about candidates

### For Administrators
1. **Access Admin Panel**: Navigate to Admin Dashboard
2. **Manage Users**: Create and manage user accounts
3. **Monitor Activity**: Review system usage and user actions
4. **Configure System**: Set up OAuth, API keys, and system settings
5. **Monitor Performance**: Track system health and performance metrics

## 🔮 Future Roadmap

### Planned Features
- **Advanced Analytics**: Detailed reporting and insights
- **Team Collaboration**: Multi-user candidate evaluation
- **Integration APIs**: Connect with ATS and HR systems
- **Mobile App**: Native mobile application
- **Advanced AI**: More sophisticated matching algorithms
- **Bulk Operations**: Mass candidate processing
- **Custom Workflows**: Configurable assessment processes

### Technical Improvements
- **Performance Optimization**: Faster matching and response times
- **Enhanced Security**: Additional security measures
- **Scalability**: Support for larger candidate databases
- **API Enhancements**: More comprehensive API endpoints
- **Monitoring**: Advanced system monitoring and alerting

## 📞 Support & Resources

### Documentation
- **README.md**: Quick start and setup guide
- **API Documentation**: Complete API reference
- **Deployment Guide**: Cloud deployment instructions
- **Troubleshooting**: Common issues and solutions

### Support Channels
- **GitHub Issues**: Bug reports and feature requests
- **Documentation**: Comprehensive guides and tutorials
- **Community**: User community and discussions

### Training Resources
- **Quickstart Guide**: Get up and running in minutes
- **Feature Tutorials**: Step-by-step feature guides
- **Best Practices**: Recommended usage patterns
- **Video Tutorials**: Visual learning resources

---

*This product documentation provides a comprehensive overview of RA Agent's capabilities, architecture, and usage. For technical implementation details, refer to the README.md and other documentation files in the repository.*
