import React from 'react';

// Minimal test app to isolate the issue
function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>✓ React is Working!</h1>
      <p>If you see this, React renders correctly.</p>
      <p>The issue is in one of the components or contexts.</p>
    </div>
  );
}

export default App;
