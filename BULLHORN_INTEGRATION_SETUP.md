# Bullhorn API Integration Setup

This document explains how to set up the Bullhorn API integration for the recruitment portal.

## Overview

The Bullhorn integration has been updated to use the official [Bullhorn REST API](https://bullhorn.github.io/rest-api-docs/#search) for candidate search functionality. The integration follows the official authentication flow and uses Lucene search syntax for querying candidates.

## Required Environment Variables

To use the Bullhorn integration, you need to set up the following environment variables:

```bash
# Required: Bullhorn API credentials
BULLHORN_API_KEY=your_username_here
BULLHORN_PASSWORD=your_password_here
BULLHORN_CLIENT_ID=your_client_id_here
BULLHORN_CLIENT_SECRET=your_client_secret_here
```

## Authentication Flow

The Bullhorn API uses a two-step authentication process:

1. **Get Login Info**: First, we call the login info endpoint to determine the correct data center and get the corporation token.

2. **Login**: Then, we authenticate using the username, password, client ID, and client secret to get a session token (BhRestToken).

## API Endpoints Used

### 1. Login Info
```
GET https://rest.bullhornstaffing.com/rest-services/loginInfo?username={API_Username}
```

### 2. Login
```
POST {restUrl}/login
```

### 3. Candidate Search
```
GET {restUrl}/{corpToken}/search/Candidate
```

## Search Features

### Lucene Query Syntax
The integration builds Lucene queries based on job descriptions:

- **Title matching**: `title:"engineer" OR title:"developer"`
- **Skills matching**: `skills:"python" OR skills:"javascript"`
- **Location filtering**: `address.city:"San Francisco" OR address.state:"CA"`
- **Company filtering**: `companyName:"Google"`
- **Experience level**: `title:"senior" OR title:"lead"`

### Search Parameters
- **Fields**: `id,firstName,lastName,title,companyName,address(city,state),skills,name,dateLastModified,email,phone,summary`
- **Count**: 20 candidates per search
- **Start**: 0 (pagination offset)

## Response Parsing

The integration parses Bullhorn's response format and converts it to our standardized `ProfileResult` format:

- **ID**: Bullhorn candidate ID
- **Name**: First name + Last name
- **Title**: Job title from Bullhorn
- **Company**: Current company name
- **Location**: City, State from address
- **Skills**: Extracted from skills field and summary
- **Experience**: Estimated based on title keywords
- **Education**: Not available in search results (requires additional API calls)
- **Profile URL**: Internal Bullhorn candidate URL
- **Match Score**: Calculated based on title, skills, and summary matching

## Match Score Calculation

The match score is calculated using the following weights:

- **Title Match**: 30% - Matches job title keywords
- **Skills Match**: 40% - Matches technology keywords
- **Summary Match**: 20% - Common words between job description and candidate summary
- **Location Match**: 10% - If location is specified in job description

## Error Handling

The integration includes comprehensive error handling:

- Authentication failures are logged and the portal is marked as unavailable
- Search errors are caught and logged with full traceback
- Individual candidate parsing errors don't stop the entire search
- All errors are logged with detailed debugging information

## Debugging

The integration includes extensive logging for debugging:

- Authentication process logging
- Query building logging
- API request/response logging
- Candidate parsing logging
- Error logging with full tracebacks

Look for log messages prefixed with `🔍 Bullhorn` to debug issues.

## Limitations

1. **Education Data**: Not available in search results, requires additional API calls
2. **Profile Images**: Not provided in search results
3. **Experience Years**: Estimated based on title keywords, not actual years
4. **Session Tokens**: Need to be refreshed periodically (not implemented yet)

## Testing

To test the Bullhorn integration:

1. Set up the required environment variables
2. Start the backend server
3. Use the Profile Search feature in the frontend
4. Select Bullhorn as a recruitment portal
5. Enter a job description and search

The integration will log detailed information about the authentication and search process.

## Future Enhancements

1. **Session Token Refresh**: Implement automatic token refresh
2. **Full Candidate Details**: Add API calls to get complete candidate information
3. **Pagination**: Implement pagination for large result sets
4. **Advanced Filtering**: Add more sophisticated filtering options
5. **Rate Limiting**: Implement rate limiting to respect API limits

