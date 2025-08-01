import React from "react";

const Reports = () => {
  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <i className="fas fa-chart-bar mr-2"></i>
              Reports & Analytics
            </h3>
          </div>
          <div className="card-body">
            <h4>Welcome to Reports Module</h4>
            <p>This is the reports and analytics page where you can:</p>
            <ul>
              <li>Generate production reports</li>
              <li>View inventory analytics</li>
              <li>Monitor quality metrics</li>
              <li>Export data to Excel/PDF</li>
            </ul>

            <div className="row mt-4">
              <div className="col-md-4">
                <div className="card border-primary">
                  <div className="card-body text-center">
                    <i className="fas fa-industry fa-3x text-primary mb-3"></i>
                    <h5>Production Reports</h5>
                    <button className="btn btn-primary">Generate</button>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card border-info">
                  <div className="card-body text-center">
                    <i className="fas fa-boxes fa-3x text-info mb-3"></i>
                    <h5>Inventory Reports</h5>
                    <button className="btn btn-info">Generate</button>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card border-warning">
                  <div className="card-body text-center">
                    <i className="fas fa-clipboard-check fa-3x text-warning mb-3"></i>
                    <h5>Quality Reports</h5>
                    <button className="btn btn-warning">Generate</button>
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

export default Reports;
