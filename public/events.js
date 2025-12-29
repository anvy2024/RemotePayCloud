document.addEventListener("DOMContentLoaded", function() {

  var displayState = '';
  var numpadKeys = document.querySelectorAll('.numpad--key');
  var total = document.getElementById('total');
  
  var connectKey = document.getElementById('key--connect');
  var chargeKey = document.getElementById('key--charge');
  var helloWorldKey = document.getElementById("key--hello-world");
  
  // Event handling for numeric keypad keys
  numpadKeys.forEach(function(key) {
    key.addEventListener("click", function() {
      var keyValue = key.id.slice(5, key.id.length);  // Get the value of the pressed key
      
      switch (true) {
        case ('12345678900'.includes(keyValue)):  // If the pressed key is a number
          if (displayState + keyValue < 1) { // Prevent values less than 1
            break;
          }
          if (displayState.length < 7) {  // Limit the number of characters displayed
            displayState += keyValue;
          }
          break;
        case keyValue === 'del':  // Handle delete key
          displayState = displayState.slice(0, displayState.length - 1);
          break;
        default:
          break;
      }
      
      // Format the display output as a decimal currency string
      if (displayState.length === 0 || displayState < 1) {
        total.innerHTML = '0.00';
      } else if (displayState.length === 1) {
        total.innerHTML = '0.0' + displayState;
      } else if (displayState.length === 2) {
        total.innerHTML = '0.' + displayState;
      } else {
        total.innerHTML = displayState.slice(0, displayState.length - 2) + '.' + displayState.slice(displayState.length - 2, displayState.length);
      }
    });
  });
  
  // Connect button click handler
  connectKey.addEventListener("click", function() {
    remotePayCloudTutorial.connect();  // Connect to the Clover Device
  });
  
  // Charge button click handler
  chargeKey.addEventListener("click", function() {
    // Parse the current total into an integer amount (cents) for the transaction
    var amount = parseInt(total.innerHTML.replace(".", "").replace("$", "")); 
    if (amount > 0) {
      remotePayCloudTutorial.performSale(amount);  // Perform a Sale transaction
    } else {
      alert("Please enter a valid amount.");
    }
  });

  // Hello World button click handler
  helloWorldKey.addEventListener("click", function() {
    remotePayCloudTutorial.showHelloWorld();  // Display "Hello World" on the Clover device
  });
});