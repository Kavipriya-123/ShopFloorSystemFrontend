import React from "react";

const QualityControl = () => {
  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <i className="fas fa-clipboard-check mr-2"></i>
              Quality Control Dashboard
            </h3>
          </div>
          <div className="card-body">
            <h4>Quality Control Overview</h4>
            <p>Monitor and manage quality control processes and inspections.</p>

            <div className="row mb-4">
              <div className="col-md-3">
                <div className="small-box bg-success">
                  <div className="inner">
                    <h3>95%</h3>
                    <p>Pass Rate</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-check-circle"></i>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="small-box bg-warning">
                  <div className="inner">
                    <h3>3</h3>
                    <p>Active Issues</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-exclamation-triangle"></i>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="small-box bg-info">
                  <div className="inner">
                    <h3>24</h3>
                    <p>Inspections Today</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-search"></i>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="small-box bg-primary">
                  <div className="inner">
                    <h3>12</h3>
                    <p>Pending Reviews</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-clipboard-list"></i>
                  </div>
                </div>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-bordered table-striped">
                <thead>
                  <tr>
                    <th>Batch ID</th>
                    <th>Product</th>
                    <th>Inspector</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>B-2025-045</td>
                    <td>Component A</td>
                    <td>John Doe</td>
                    <td>
                      <span className="badge badge-danger">Failed</span>
                    </td>
                    <td>2025-07-30</td>
                    <td>
                      <button className="btn btn-sm btn-primary mr-1">
                        Review
                      </button>
                      <button className="btn btn-sm btn-info">Details</button>
                    </td>
                  </tr>
                  <tr>
                    <td>B-2025-046</td>
                    <td>Component B</td>
                    <td>Jane Smith</td>
                    <td>
                      <span className="badge badge-success">Passed</span>
                    </td>
                    <td>2025-07-30</td>
                    <td>
                      <button className="btn btn-sm btn-primary mr-1">
                        Review
                      </button>
                      <button className="btn btn-sm btn-info">Details</button>
                    </td>
                  </tr>
                  <tr>
                    <td>B-2025-047</td>
                    <td>Component C</td>
                    <td>Mike Johnson</td>
                    <td>
                      <span className="badge badge-warning">Pending</span>
                    </td>
                    <td>2025-07-30</td>
                    <td>
                      <button className="btn btn-sm btn-primary mr-1">
                        Review
                      </button>
                      <button className="btn btn-sm btn-info">Details</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QualityControl;
