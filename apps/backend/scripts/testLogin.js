async function testLogin() {
  console.log('Sending login request...');
  const res = await fetch('http://localhost:5000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@databridgeai.com', password: 'AdminPassword123!' })
  });
  
  const cookies = res.headers.get('set-cookie');
  console.log('Login Status:', res.status);
  console.log('Set-Cookie:', cookies);
  
  const data = await res.json();
  console.log('Login Data:', data);
  
  if (res.ok && cookies) {
    console.log('Fetching /me...');
    // Parse the token from cookie
    const token = cookies.split(';').find(c => c.includes('accessToken=')).split('=')[1];
    
    const resMe = await fetch('http://localhost:5000/api/v1/auth/me', {
      headers: {
        'Cookie': `accessToken=${token}`
      }
    });
    
    console.log('Me Status:', resMe.status);
    const dataMe = await resMe.json();
    console.log('Me Data:', JSON.stringify(dataMe, null, 2));
  }
}
testLogin().catch(console.error);
