# Play History Verification Guide

## How to Verify Play History is Working

### 1. Check Browser Console
When you play a song, you should see console logs:
- `Saving play history: {songId, songName, artist, emotion, genre}`
- `Play history saved successfully: {data}`

### 2. Check Backend Console
When a song is played, you should see:
- `Received history request: {userId, songId, songName, artist, emotion, genre}`
- `Play history created successfully: {historyId}`

### 3. Check Database
You can verify in MongoDB:
```javascript
// Connect to MongoDB and run:
db.playhistories.find().sort({playedAt: -1}).limit(10)
```

### 4. Check History Page
1. Navigate to `/history` or click "Listening History" in Settings
2. You should see all played songs listed
3. Check filters: Today, Last Week, Last Month, All Time

## Troubleshooting

### If history is not being saved:

1. **Check if user is logged in**
   - Console should show: "No token found, skipping history save" if not logged in
   - Make sure you're logged in before playing songs

2. **Check network requests**
   - Open browser DevTools → Network tab
   - Look for POST request to `/api/history/add`
   - Check if it returns 201 status code

3. **Check backend logs**
   - Look for "Received history request" in backend console
   - Check for any error messages

4. **Verify track data structure**
   - Tracks should have: `id`, `name`, `artists[0].name`
   - Check console.log output to see what data is being sent

5. **Check MongoDB connection**
   - Verify MongoDB is running
   - Check `MONGO_URI` in `.env` file

## Expected Behavior

- ✅ Every song played should create a history entry
- ✅ History includes: song name, artist, emotion, genre, timestamp
- ✅ History page displays all entries sorted by date (newest first)
- ✅ Filters work correctly (Today, Week, Month, All)
- ✅ Suggestions are generated based on listening patterns

## Testing Steps

1. **Login** to the application
2. **Play a song** from Dashboard, Search, or Playlist
3. **Check browser console** for "Play history saved successfully"
4. **Navigate to History page** (`/history`)
5. **Verify** the song appears in the history list
6. **Test filters** - switch between Today, Week, Month, All
7. **Check suggestions** - scroll to bottom to see recommendations

