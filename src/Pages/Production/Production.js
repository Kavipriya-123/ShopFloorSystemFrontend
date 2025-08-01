import React from "react";
import { Link } from "react-router-dom";

const Production = () => {
  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <i className="fas fa-industry mr-2"></i>
              Production Management
            </h3>
          </div>
          <div className="card-body">
            <h4>Welcome to Production Module</h4>
            <p>This is the production management page where you can:</p>
            <ul>
              <li>Manage work orders</li>
              <li>Track production progress</li>
              <li>Monitor quality control</li>
              <li>Schedule production activities</li>
            </ul>

            <div className="row mt-4 mb-4">
              <div className="col-md-4">
                <div className="card border-primary">
                  <div className="card-body text-center">
                    <i className="fas fa-clipboard-list fa-3x text-primary mb-3"></i>
                    <h5>Work Orders</h5>
                    <p className="text-muted">Manage production work orders</p>
                    <Link
                      to="/production/work-orders"
                      className="btn btn-primary"
                    >
                      View Work Orders
                    </Link>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card border-warning">
                  <div className="card-body text-center">
                    <i className="fas fa-clipboard-check fa-3x text-warning mb-3"></i>
                    <h5>Quality Control</h5>
                    <p className="text-muted">Quality assurance and control</p>
                    <Link to="/production/quality" className="btn btn-warning">
                      View Quality Control
                    </Link>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card border-success">
                  <div className="card-body text-center">
                    <i className="fas fa-calendar-alt fa-3x text-success mb-3"></i>
                    <h5>Production Planning</h5>
                    <p className="text-muted">Plan and schedule production</p>
                    <button className="btn btn-success">Coming Soon</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="row mt-4">
              <div className="col-md-3">
                <div className="small-box bg-info">
                  <div className="inner">
                    <h3>24</h3>
                    <p>Active Work Orders</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-clipboard-list"></i>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="small-box bg-success">
                  <div className="inner">
                    <h3>8</h3>
                    <p>Production Lines</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-industry"></i>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="small-box bg-warning">
                  <div className="inner">
                    <h3>3</h3>
                    <p>Quality Issues</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-exclamation-triangle"></i>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="small-box bg-danger">
                  <div className="inner">
                    <h3>12</h3>
                    <p>Pending Tasks</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-tasks"></i>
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

export default Production;
