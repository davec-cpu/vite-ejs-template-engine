// Main JavaScript file with hot reload support
console.log('🚀 App initialized');
// import "../input.css";
// Function to add interactivity
function initializeApp() {
  // Add click event to main content
  console.log("initializing app...");
  const mainContent = document.querySelector('.main-content');
  if (mainContent) {
    mainContent.addEventListener('click', function() {
      console.log('Main content clicked!');
      this.style.transform = this.style.transform ? '' : 'scale(1.02)';
      this.style.transition = 'transform 0.3s ease';
    });
  }

  // Add navigation hover effects
  const navLinks = document.querySelectorAll('.nav a');
  navLinks.forEach(link => {
    link.addEventListener('mouseenter', function() {
      console.log(`Hovering over: ${this.textContent}`);
    });
  });

  // Auto-update time if element exists
  const timeElement = document.querySelector('#current-time');
  if (timeElement) {
    updateTime();
    setInterval(updateTime, 1000);
  }

  // Add button click handlers
  const buttons = document.querySelectorAll('.btn');
  buttons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      console.log(`Button clicked: ${this.textContent}`);
      
      // Add visual feedback
      this.style.transform = 'scale(0.95)';
      setTimeout(() => {
        this.style.transform = 'scale(1)';
      }, 150);
    });
  });
}

// Function to update current time
function updateTime() {
  const timeElement = document.querySelector('#current-time');
  if (timeElement) {
    const now = new Date();
    timeElement.textContent = now.toLocaleTimeString('vi-VN');
  }
}

// Function to show hot reload message
function showHotReloadMessage() {
  console.log('🔥 Hot reload active - changes will be reflected automatically!');
  
  // Show visual indicator
  const indicator = document.createElement('div');
  indicator.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: #4CAF50;
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;
  indicator.textContent = '🔥 Hot Reload Active';
  document.body.appendChild(indicator);
  
  // Fade in
  setTimeout(() => indicator.style.opacity = '1', 100);
  
  // Fade out after 3 seconds
  setTimeout(() => {
    indicator.style.opacity = '0';
    setTimeout(() => indicator.remove(), 300);
  }, 3000);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
  showHotReloadMessage();
});

// Hot reload detection
if (import.meta.hot) {
  import.meta.hot.accept(() => {
    console.log('🔥 Hot reload triggered!');
    showHotReloadMessage();
  });
}