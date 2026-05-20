import fs from 'fs';
import path from 'path';

async function testUpload() {
  const fileContent = fs.readFileSync('package.json');
  const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
  
  let body = '';
  body += '--' + boundary + '\r\n';
  body += 'Content-Disposition: form-data; name="title"\r\n\r\n';
  body += 'Test\r\n';
  body += '--' + boundary + '\r\n';
  body += 'Content-Disposition: form-data; name="file"; filename="test.pdf"\r\n';
  body += 'Content-Type: application/pdf\r\n\r\n';
  
  const payload = Buffer.concat([
    Buffer.from(body, 'utf8'),
    fileContent,
    Buffer.from('\r\n--' + boundary + '--\r\n', 'utf8')
  ]);

  console.log("Sending request...");
  try {
    const res = await fetch('http://localhost:3000/api/exam/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data; boundary=' + boundary
      },
      body: payload
    });
    
    console.log("Status:", res.status);
    const text = await res.text();
    console.log("Response Text:", text);
  } catch (err) {
    console.error("Fetch Error:", err);
  }
}

testUpload();
