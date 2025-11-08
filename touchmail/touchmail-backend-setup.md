# TouchMail Web Backend Setup Guide

## Complete Setup for Today ✅

---

## **Step 1: Supabase Project Setup**

### 1.1 Create Supabase Project
- Go to https://supabase.com
- Sign up / Login
- Click "New Project"
- Project Name: `touchmail`
- Database Password: Strong password (save it!)
- Region: `ap-south-1` (Mumbai - closest to you)
- Click "Create new project" (wait 2-3 minutes)

### 1.2 Get Your Credentials
After project is created:
- Go to Settings → API
- Copy these and save in `.env.local`:
  ```
  REACT_APP_SUPABASE_URL=<your_project_url>
  REACT_APP_SUPABASE_ANON_KEY=<your_anon_key>
  ```

---

## **Step 2: Database Schema**

### 2.1 Create Tables (SQL Editor)
Go to SQL Editor → New Query → Run these one by one:

#### Table 1: users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  user_name VARCHAR NOT NULL,
  profile_picture TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Table 2: devices
```sql
CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_name VARCHAR NOT NULL,
  device_token VARCHAR UNIQUE,
  status VARCHAR DEFAULT 'online',
  last_seen TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Table 3: messages
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  message_type VARCHAR DEFAULT 'text',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Table 4: message_attachments (optional, for future)
```sql
CREATE TABLE message_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_type VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 2.2 Enable Realtime for Messages Table
- Go to Database → Realtime
- Click on `messages` table
- Enable "Realtime" toggle

---

## **Step 3: Authentication Setup**

### 3.1 Enable Email Auth
- Go to Authentication → Providers
- Email: Toggle ON (already on by default)
- Click "Save"

### 3.2 Email Templates (Optional but nice)
- Go to Authentication → Email Templates
- Customize "Confirm signup" email if you want

---

## **Step 4: Row Level Security (RLS) - Security**

### 4.1 Enable RLS
Go to Database → Tables:
- Click `users` table → Policies → Enable RLS
- Click `messages` table → Policies → Enable RLS
- Click `devices` table → Policies → Enable RLS

### 4.2 Add Policies (SQL Editor)

#### For users table:
```sql
-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);
```

#### For devices table:
```sql
-- Users can read their own devices
CREATE POLICY "Users can read own devices"
  ON devices FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create devices
CREATE POLICY "Users can create devices"
  ON devices FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

#### For messages table:
```sql
-- Users can read messages sent to their devices
CREATE POLICY "Users can read messages to their devices"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM devices
      WHERE devices.id = messages.receiver_device_id
      AND devices.user_id = auth.uid()
    )
    OR auth.uid() = sender_id
  );

-- Users can insert messages
CREATE POLICY "Users can insert messages"
  ON messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- Users can update message read status
CREATE POLICY "Users can update message read status"
  ON messages FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM devices
      WHERE devices.id = messages.receiver_device_id
      AND devices.user_id = auth.uid()
    )
  );
```

---

## **Step 5: Environment Variables**

Create `.env.local` in your React project root:
```
REACT_APP_SUPABASE_URL=your_project_url_here
REACT_APP_SUPABASE_ANON_KEY=your_anon_key_here
```

---

## **Step 6: Install Dependencies**

```bash
npm install @supabase/supabase-js
```

---

## **Data Flow**

```
GF (Web App) 
  → Types message 
  → Sends to Supabase (messages table)
  → ESP32 polls/listens to Supabase 
  → Receives on touchscreen
  → Marks as read in Supabase
  → Web shows "read" status
```

---

## **Testing Checklist**

- [ ] Supabase project created
- [ ] All 4 tables created
- [ ] Realtime enabled on messages table
- [ ] RLS policies added
- [ ] Environment variables set
- [ ] React app receives messages in real-time
- [ ] Messages persist in database

---

## **Quick Commands for Testing**

After setup, run in your React app:
```bash
npm start
```

Then:
1. Sign up with GF's email
2. Send a test message
3. Check Supabase → messages table (message should appear!)
4. Enable "Realtime" mode in Supabase dashboard to see live updates

---

## **Troubleshooting**

| Issue | Solution |
|-------|----------|
| Auth not working | Check Supabase URL & Key in .env |
| Messages not saving | Check RLS policies on messages table |
| Realtime not working | Ensure Realtime is enabled on messages table |
| CORS error | Add domain to Supabase → Authentication → Authorized redirect URLs |

---

**Ab tera React app full Supabase ke saath kaam karega!** ✅
