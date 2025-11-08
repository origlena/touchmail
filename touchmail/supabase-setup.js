/*
============================================
TOUCHMAIL - COMPLETE SUPABASE BACKEND SETUP
============================================

This file contains complete instructions for setting up the Supabase backend.
Follow these steps to connect your TouchMail app to a real database.

============================================
1. CREATE SUPABASE PROJECT
============================================

1. Go to https://supabase.com
2. Click "Start your project"
3. Create a new project:
   - Organization: Create new or select existing
   - Project Name: "TouchMail"
   - Database Password: (save this securely)
   - Region: Choose closest to your users
4. Wait for project to be created (2-3 minutes)
5. Copy your project URL and anon key from Settings > API

============================================
2. DATABASE SCHEMA
============================================

Run these SQL commands in Supabase SQL Editor:
*/

/*
-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  user_name TEXT NOT NULL,
  profile_picture TEXT DEFAULT '👤',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create devices table
CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  device_name TEXT NOT NULL,
  status TEXT DEFAULT 'offline' CHECK (status IN ('online', 'offline')),
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID NOT NULL,
  receiver_id UUID NOT NULL,
  message_text TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'emoji')),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_devices_user_id ON devices(user_id);

/*
============================================
3. ROW LEVEL SECURITY (RLS)
============================================

Enable RLS and create policies for secure access:

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their profile on signup"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Devices table policies
CREATE POLICY "Users can view their own devices"
  ON devices FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own devices"
  ON devices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own devices"
  ON devices FOR UPDATE
  USING (auth.uid() = user_id);

-- Messages table policies
CREATE POLICY "Users can view their own messages"
  ON messages FOR SELECT
  USING (
    auth.uid()::text = sender_id::text OR 
    auth.uid()::text IN (
      SELECT user_id::text FROM devices WHERE id::text = receiver_id::text
    )
  );

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  WITH CHECK (auth.uid()::text = sender_id::text);

CREATE POLICY "Users can update read status"
  ON messages FOR UPDATE
  USING (
    auth.uid()::text IN (
      SELECT user_id::text FROM devices WHERE id::text = receiver_id::text
    )
  );

/*
============================================
4. REALTIME SUBSCRIPTIONS
============================================

Enable real-time for messages table:

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
*/

/*
============================================
5. STORAGE (Optional - for future image messages)
============================================

Create storage bucket for message attachments:

-- Create bucket in Supabase Dashboard > Storage
-- Bucket name: 'message-attachments'
-- Public: false

-- Storage policies (run in SQL editor)
-- CREATE POLICY "Users can upload their own files"
--   ON storage.objects FOR INSERT
--   WITH CHECK (bucket_id = 'message-attachments' AND auth.uid()::text = owner);

-- CREATE POLICY "Users can view their own files"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'message-attachments');
*/

/*
============================================
6. DATABASE FUNCTIONS (Optional)
============================================

Useful functions for advanced features:

-- Function to get unread message count
-- CREATE OR REPLACE FUNCTION get_unread_count(user_uuid UUID)
-- RETURNS INTEGER AS $$
--   SELECT COUNT(*)::INTEGER
--   FROM messages m
--   JOIN devices d ON m.receiver_id = d.id
--   WHERE d.user_id = user_uuid
--     AND m.is_read = FALSE;
-- $$ LANGUAGE SQL SECURITY DEFINER;

-- Function to mark messages as read
-- CREATE OR REPLACE FUNCTION mark_messages_read(device_uuid UUID)
-- RETURNS VOID AS $$
--   UPDATE messages
--   SET is_read = TRUE
--   WHERE receiver_id = device_uuid
--     AND is_read = FALSE;
-- $$ LANGUAGE SQL SECURITY DEFINER;

-- Function to update device status
-- CREATE OR REPLACE FUNCTION update_device_status(device_uuid UUID, new_status TEXT)
-- RETURNS VOID AS $$
--   UPDATE devices
--   SET status = new_status,
--       last_seen = NOW()
--   WHERE id = device_uuid;
-- $$ LANGUAGE SQL SECURITY DEFINER;
*/
*/

/*
============================================
7. TEST DATA (Optional - for development)
============================================

Insert sample data for testing:
*/

-- Note: Replace USER_ID with actual user ID after signup
-- This is just for reference, actual data will be created through the app

INSERT INTO devices (user_id, device_name, status)
VALUES 
  ('YOUR_USER_ID', 'Your ESP', 'online');

INSERT INTO messages (sender_id, receiver_id, message_text, message_type)
VALUES
  ('DEVICE_ID', 'YOUR_USER_ID', 'Hello from your device! ❤️', 'text'),
  ('YOUR_USER_ID', 'DEVICE_ID', 'Hi! Testing the app 💕', 'text');
*/

/*
============================================
8. ENVIRONMENT CONFIGURATION
============================================

For Web App:
--------------
Update index.html with your credentials:

const DEMO_MODE = false; // Change to false
const supabaseUrl = 'https://your-project.supabase.co';
const supabaseKey = 'your-anon-key-here';


For ESP32 Device:
-----------------
Use the Supabase REST API:

POST https://your-project.supabase.co/rest/v1/messages
Headers:
  - apikey: your-anon-key
  - Authorization: Bearer your-anon-key
  - Content-Type: application/json
  - Prefer: return=representation

Body:
{
  "sender_id": "device-uuid",
  "receiver_id": "user-uuid",
  "message_text": "Hello from ESP32!",
  "message_type": "text"
}


GET Messages:
GET https://your-project.supabase.co/rest/v1/messages?receiver_id=eq.device-uuid&order=created_at.desc&limit=10
Headers:
  - apikey: your-anon-key
  - Authorization: Bearer your-anon-key

============================================
9. ESP32 INTEGRATION CODE (Arduino)
============================================
*/

/*
// ESP32 Arduino Code Example
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* supabaseUrl = "https://your-project.supabase.co";
const char* supabaseKey = "your-anon-key";
String deviceId = "your-device-uuid";
String userId = "user-uuid";

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("\nWiFi Connected!");
}

void sendMessage(String message) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    String url = String(supabaseUrl) + "/rest/v1/messages";
    http.begin(url);
    
    http.addHeader("apikey", supabaseKey);
    http.addHeader("Authorization", "Bearer " + String(supabaseKey));
    http.addHeader("Content-Type", "application/json");
    http.addHeader("Prefer", "return=representation");
    
    StaticJsonDocument<200> doc;
    doc["sender_id"] = deviceId;
    doc["receiver_id"] = userId;
    doc["message_text"] = message;
    doc["message_type"] = "text";
    
    String jsonString;
    serializeJson(doc, jsonString);
    
    int httpCode = http.POST(jsonString);
    
    if (httpCode > 0) {
      String response = http.getString();
      Serial.println("Message sent: " + response);
    } else {
      Serial.println("Error sending message");
    }
    
    http.end();
  }
}

void checkNewMessages() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    String url = String(supabaseUrl) + "/rest/v1/messages?receiver_id=eq." + deviceId + "&is_read=eq.false&order=created_at.desc";
    http.begin(url);
    
    http.addHeader("apikey", supabaseKey);
    http.addHeader("Authorization", "Bearer " + String(supabaseKey));
    
    int httpCode = http.GET();
    
    if (httpCode > 0) {
      String response = http.getString();
      
      DynamicJsonDocument doc(1024);
      deserializeJson(doc, response);
      
      JsonArray messages = doc.as<JsonArray>();
      
      for (JsonObject msg : messages) {
        String messageText = msg["message_text"];
        String messageId = msg["id"];
        
        Serial.println("New message: " + messageText);
        
        // Mark as read
        markAsRead(messageId);
      }
    }
    
    http.end();
  }
}

void markAsRead(String messageId) {
  HTTPClient http;
  
  String url = String(supabaseUrl) + "/rest/v1/messages?id=eq." + messageId;
  http.begin(url);
  
  http.addHeader("apikey", supabaseKey);
  http.addHeader("Authorization", "Bearer " + String(supabaseKey));
  http.addHeader("Content-Type", "application/json");
  
  String payload = "{\"is_read\":true}";
  int httpCode = http.PATCH(payload);
  
  http.end();
}

void loop() {
  // Check for new messages every 5 seconds
  checkNewMessages();
  delay(5000);
}
*/

/*
============================================
10. SECURITY BEST PRACTICES
============================================

1. Never expose your Supabase service_role key in client code
2. Always use the anon key for client-side applications
3. Rely on RLS policies for data security
4. Enable email verification in Supabase Auth settings
5. Set up password policies (min length, complexity)
6. Use HTTPS only for all API calls
7. Implement rate limiting for message sending
8. Regularly backup your database
9. Monitor logs for suspicious activity
10. Keep Supabase client libraries updated

============================================
11. DEPLOYMENT CHECKLIST
============================================

□ Create Supabase project
□ Run all SQL commands for schema
□ Enable RLS and create policies
□ Enable realtime for messages table
□ Configure authentication settings
□ Update app with Supabase credentials
□ Test signup flow
□ Test login flow
□ Test message sending
□ Test real-time updates
□ Configure ESP32 device
□ Test ESP32 to web communication
□ Test web to ESP32 communication
□ Set up monitoring and alerts
□ Deploy web app to hosting platform
□ Update CORS settings if needed

============================================
12. TROUBLESHOOTING
============================================

Common Issues:

1. "Failed to fetch" error:
   - Check if Supabase URL is correct
   - Verify anon key is valid
   - Check CORS settings in Supabase

2. RLS policy errors:
   - Verify user is authenticated
   - Check policy conditions
   - Test policies in SQL editor

3. Real-time not working:
   - Ensure table is added to realtime publication
   - Check subscription channel name
   - Verify user has SELECT permission

4. ESP32 connection issues:
   - Verify WiFi credentials
   - Check Supabase URL and key
   - Ensure device has internet access
   - Verify JSON payload format

============================================
13. API ENDPOINTS REFERENCE
============================================

Base URL: https://your-project.supabase.co

Auth:
- POST /auth/v1/signup - Create account
- POST /auth/v1/token?grant_type=password - Login
- POST /auth/v1/logout - Logout
- GET /auth/v1/user - Get current user

Database:
- GET /rest/v1/messages - List messages
- POST /rest/v1/messages - Create message
- PATCH /rest/v1/messages?id=eq.{id} - Update message
- GET /rest/v1/devices - List devices
- POST /rest/v1/devices - Create device
- PATCH /rest/v1/devices?id=eq.{id} - Update device

Realtime:
- Connect to wss://your-project.supabase.co/realtime/v1/websocket

============================================
14. FUTURE ENHANCEMENTS
============================================

1. Image/Photo messaging
2. Voice messages
3. Typing indicators
4. Read receipts
5. Message reactions (emoji)
6. Push notifications
7. Multi-device support
8. Message search
9. Message deletion
10. User blocking
11. Chat backup/export
12. End-to-end encryption

============================================
FOR SUPPORT:
============================================

Supabase Docs: https://supabase.com/docs
Supabase Discord: https://discord.supabase.com
TouchMail Support: contact your developer

============================================
*/

// This file is for documentation purposes only.
// All actual implementation is in index.html
console.log('TouchMail Supabase Setup Guide Loaded');
console.log('See comments in this file for complete backend setup instructions');