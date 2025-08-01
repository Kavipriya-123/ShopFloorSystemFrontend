import React from "react";

const Settings = () => {
  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <i className="fas fa-cog mr-2"></i>
              System Settings
            </h3>
          </div>
          <div className="card-body">
            <h4>Welcome to Settings Module</h4>
            <p>This is the system settings page where you can:</p>
            <ul>
              <li>Manage user accounts</li>
              <li>Configure system parameters</li>
              <li>Set up departments and roles</li>
              <li>Backup and restore data</li>
            </ul>

            <div className="row mt-4">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-header">
                    <h5>System Information</h5>
                  </div>
                  <div className="card-body">
                    <p>
                      <strong>Version:</strong> SFCS v2.1.0
                    </p>
                    <p>
                      <strong>Database:</strong> Connected
                    </p>
                    <p>
                      <strong>Last Backup:</strong> 2025-07-30 06:00 AM
                    </p>
                    <p>
                      <strong>Active Users:</strong> 24
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card">
                  <div className="card-header">
                    <h5>Quick Actions</h5>
                  </div>
                  <div className="card-body">
                    <button className="btn btn-primary btn-block mb-2">
                      <i className="fas fa-users mr-2"></i>Manage Users
                    </button>
                    <button className="btn btn-info btn-block mb-2">
                      <i className="fas fa-database mr-2"></i>Backup Database
                    </button>
                    <button className="btn btn-warning btn-block">
                      <i className="fas fa-cog mr-2"></i>System Config
                    </button>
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

export default Settings;
