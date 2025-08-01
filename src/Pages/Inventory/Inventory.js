import React from "react";

const Inventory = () => {
  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <i className="fas fa-boxes mr-2"></i>
              Inventory Management
            </h3>
          </div>
          <div className="card-body">
            <h4>Welcome to Inventory Module</h4>
            <p>This is the inventory management page where you can:</p>
            <ul>
              <li>Track stock levels</li>
              <li>Manage raw materials</li>
              <li>Monitor finished goods</li>
              <li>Generate inventory reports</li>
            </ul>

            <div className="row mt-4">
              <div className="col-md-4">
                <div className="small-box bg-primary">
                  <div className="inner">
                    <h3>450</h3>
                    <p>Total Items</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-boxes"></i>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="small-box bg-warning">
                  <div className="inner">
                    <h3>12</h3>
                    <p>Low Stock Alerts</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-exclamation-triangle"></i>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="small-box bg-success">
                  <div className="inner">
                    <h3>85%</h3>
                    <p>Stock Efficiency</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-chart-line"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
