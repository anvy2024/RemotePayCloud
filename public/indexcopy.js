var clover = require("remote-pay-cloud");

// RemotePayCloudTutorial object definition
RemotePayCloudTutorial = function() {
  // Extract merchant_id and access_token from URL
  this.merchant_id = window.location.href.match(/merchant_id=([^&]*)/)[1];
  this.access_token = window.location.href.match(/access_token=([^&]*)/)[1];

  // Configure Clover domain (sandbox or production)
  this.targetCloverDomain = window.location.href.includes("localhost") 
    ? "https://sandbox.dev.clover.com" 
    : "https://www.clover.com";

  // Add your remoteApplicationId (or use Clover's default)
  //this.remoteApplicationId = "CLOVERDEV.655VQ41Z9CVF8"; // This is the Clover CodeLab ID
  this.remoteApplicationId = "3QJ4WTVSMZPEJ";
  this.friendlyId = "Primary POS";  // Set a name for your POS
};

// Display 'Hello World' message on the Clover device
RemotePayCloudTutorial.prototype.showHelloWorld = function() {
  this.cloverConnector.showMessage("Hello World");
};

// Connect to the Clover device
RemotePayCloudTutorial.prototype.connect = function() {
  var deviceId = document.getElementById("select--clover-device-serials").value;
  
  if (!deviceId) {
    alert("Please select a Clover device to connect.");
    return;
  }

  // Create configuration for the Clover Connector
  var cloverConnectorFactoryConfiguration = {};
  cloverConnectorFactoryConfiguration[clover.CloverConnectorFactoryBuilder.FACTORY_VERSION] = clover.CloverConnectorFactoryBuilder.VERSION_12;
  var cloverConnectorFactory = clover.CloverConnectorFactoryBuilder.createICloverConnectorFactory(cloverConnectorFactoryConfiguration);

  const configBuilder = new clover.WebSocketCloudCloverDeviceConfigurationBuilder(
    this.remoteApplicationId, deviceId, this.merchant_id, this.access_token
  );
  configBuilder.setCloverServer(this.targetCloverDomain);
  configBuilder.setFriendlyId(this.friendlyId);
  var cloudConfig = configBuilder.build();

  this.cloverConnector = cloverConnectorFactory.createICloverConnector(cloudConfig);
  this.cloverConnector.initializeConnection();
};

// Perform a Sale transaction
RemotePayCloudTutorial.prototype.performSale = function(amount) {
  var saleRequest = new clover.remotepay.SaleRequest();
  saleRequest.setAmount(amount);
  saleRequest.setExternalId(clover.CloverID.getNewId()); // Generate a unique transaction ID
  this.cloverConnector.sale(saleRequest);
};

module.exports = RemotePayCloudTutorial;