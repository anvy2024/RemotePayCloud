var clover = require("remote-pay-cloud");

// RemotePayCloudTutorial object
var RemotePayCloudTutorial = function() {
    // Configure Merchant information and verified Token
    this.merchant_id = "MSRD23KFCCVV1";
    this.access_token = "f472bfff-7eca-5e64-3a23-93568861da70";
    this.targetCloverDomain = "https://sandbox.dev.clover.com";
    
    // Default Remote Application ID (RAID) for CodeLab
    //this.remoteApplicationId = "CLOVERDEV.655VQ41Z9CVF8";
    this.remoteApplicationId = "3QJ4WTVSMZPEJ";
    this.friendlyId = "Primary POS";

    // Expose the object to window so other script files can access it
    window.remotePayCloudTutorial = this;
};

// Function to connect to the Clover device
RemotePayCloudTutorial.prototype.connect = function() {
    var deviceId = document.getElementById("select--clover-device-serials").value;
    
    if (!deviceId) {
        alert("Please select a device from the list before connecting!");
        return;
    }

    // Configure CloverConnectorFactory
    var cloverConnectorFactoryConfiguration = {};
    cloverConnectorFactoryConfiguration[clover.CloverConnectorFactoryBuilder.FACTORY_VERSION] = clover.CloverConnectorFactoryBuilder.VERSION_12;
    
    var cloverConnectorFactory = clover.CloverConnectorFactoryBuilder.createICloverConnectorFactory(cloverConnectorFactoryConfiguration);
    
    // Build WebSocket Cloud configuration
    const configBuilder = new clover.WebSocketCloudCloverDeviceConfigurationBuilder(
        this.remoteApplicationId, 
        deviceId, 
        this.merchant_id, 
        this.access_token
    );
    
    configBuilder.setCloverServer(this.targetCloverDomain);
    configBuilder.setFriendlyId(this.friendlyId);
    var cloudConfig = configBuilder.build();  
    
    this.cloverConnector = cloverConnectorFactory.createICloverConnector(cloudConfig);

    // Implement CloverConnectorListener to handle events
    var connectorListener = new clover.remotepay.ICloverConnectorListener();

    // Update UI when the device is ready
    connectorListener.onDeviceReady = function() {
        if (window.setPOSStatus) {
            window.setPOSStatus(true); // Change badge to green
        }
    };

    // Update UI when the device is disconnected
    connectorListener.onDeviceDisconnected = function() {
        if (window.setPOSStatus) {
            window.setPOSStatus(false); // Change badge to red
        }
    };

    // Handle device error display
    connectorListener.onDeviceError = function(deviceErrorEvent) {
        alert("Device error: " + deviceErrorEvent.getMessage());
    };

    // Handle customer signature verification on POS screen
    connectorListener.onVerifySignatureRequest = function(verifySignatureRequest) {
        var canvas = document.getElementById("verify-signature-canvas");
        var ctx = canvas.getContext('2d');
        
        // Clear previous signature and draw the new signature on the Canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.scale(0.25, 0.25);
        ctx.beginPath();
        
        var strokes = verifySignatureRequest.getSignature().strokes;
        for (var i = 0; i < strokes.length; i++) {
            var points = strokes[i].points;
            ctx.moveTo(points[0].x, points[0].y);
            for (var j = 1; j < points.length; j++) {
                ctx.lineTo(points[j].x, points[j].y);
                ctx.stroke();
            }
        }
        ctx.scale(4, 4);

        // Merchant decides whether to accept or reject the signature
        setTimeout(function() {
            if (confirm("Is the signature valid? Click OK to accept the payment.")) {
                this.cloverConnector.acceptSignature(verifySignatureRequest);
            } else {
                this.cloverConnector.rejectSignature(verifySignatureRequest);
            }
        }.bind(this), 500);
    }.bind(this);

    // Handle transaction result response
    connectorListener.onSaleResponse = function(saleResponse) {
        if (saleResponse.getSuccess()) {
            alert("Transaction successful!");
        } else {
            alert("Transaction failed: " + saleResponse.getMessage());
        }
    };
    
    this.cloverConnector.addCloverConnectorListener(connectorListener);
    this.cloverConnector.initializeConnection();
};

// Function to display "Hello World" message on the device
RemotePayCloudTutorial.prototype.showHelloWorld = function() {
    if (this.cloverConnector) {
        this.cloverConnector.showMessage("Hello World");
        // Return to the welcome screen after 3 seconds
        setTimeout(() => this.cloverConnector.showWelcomeScreen(), 3000);
    } else {
        alert("Please connect the device first!");
    }
};

// Function to initiate a sales transaction
RemotePayCloudTutorial.prototype.performSale = function(amountInCents) {
    if (!this.cloverConnector) {
        alert("Not connected to Clover device!");
        return;
    }
    
    var saleRequest = new clover.remotepay.SaleRequest();
    saleRequest.setAmount(amountInCents); // Amount in cents
    saleRequest.setExternalId(clover.CloverID.getNewId()); // Generate a unique transaction ID
    
    this.cloverConnector.sale(saleRequest);
};

// Automatically initialize when the file is loaded
new RemotePayCloudTutorial();

module.exports = RemotePayCloudTutorial;
