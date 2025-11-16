# Firestore Security Rules

## 🔥 Update Your Firestore Rules

Go to [Firebase Console](https://console.firebase.google.com) → Your Project → Firestore Database → Rules

Replace the rules with the following:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Branches
      match /branches/{branchId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }

      // Modules
      match /modules/{moduleId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;

        // Description Points
        match /descriptionPoints/{itemId} {
          allow read, write: if request.auth != null && request.auth.uid == userId;
        }

        // Problem Items
        match /problemItems/{itemId} {
          allow read, write: if request.auth != null && request.auth.uid == userId;
        }
      }

      // Study Logs
      match /studyLogs/{logId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

## 📋 Troubleshooting

### Error: "Permission denied" or "Missing or insufficient permissions"

- **Solution**: Update your Firestore rules (see above)
- Make sure rules are published (click "Publish")

### Error: "Firebase Firestore is not initialized"

- Check your `.env.local` file exists
- Verify all Firebase environment variables are set correctly
- Restart your dev server after changing `.env.local`

### Error: "User ID is missing"

- Make sure you're signed in with Google
- Check that Firebase Authentication is enabled
- Verify Google Sign-in is enabled in Firebase Console

### Error: "Network error" or connection issues

- Check your internet connection
- Verify Firebase project is active
- Check browser console for detailed error messages

## ✅ Quick Checklist

- [ ] `.env.local` file exists with Firebase config
- [ ] Firestore Database is enabled (not just Realtime Database)
- [ ] Firestore security rules are updated (see above)
- [ ] Rules are published
- [ ] Firebase Authentication is enabled
- [ ] Google Sign-in provider is enabled
- [ ] You are signed in to the app
- [ ] Dev server was restarted after `.env.local` changes
