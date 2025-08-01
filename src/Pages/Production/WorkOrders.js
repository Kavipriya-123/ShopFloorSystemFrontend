import React from "react";

const WorkOrders = () => {
  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <i className="fas fa-clipboard-list mr-2"></i>
              Work Orders Management
            </h3>
          </div>
          <div className="card-body">
            <h4>Work Orders List</h4>
            <p>Manage and track all production work orders from this page.</p>

            <div className="table-responsive">
              <table className="table table-bordered table-striped">
                <thead>
                  <tr>
                    <th>Work Order ID</th>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>WO-2025-001</td>
                    <td>Component A</td>
                    <td>100</td>
                    <td>
                      <span className="badge badge-success">Completed</span>
                    </td>
                    <td>2025-07-30</td>
                    <td>
                      <button className="btn btn-sm btn-primary mr-1">
                        View
                      </button>
                      <button className="btn btn-sm btn-warning">Edit</button>
                    </td>
                  </tr>
                  <tr>
                    <td>WO-2025-002</td>
                    <td>Component B</td>
                    <td>150</td>
                    <td>
                      <span className="badge badge-primary">In Progress</span>
                    </td>
                    <td>2025-08-01</td>
                    <td>
                      <button className="btn btn-sm btn-primary mr-1">
                        View
                      </button>
                      <button className="btn btn-sm btn-warning">Edit</button>
                    </td>
                  </tr>
                  <tr>
                    <td>WO-2025-003</td>
                    <td>Component C</td>
                    <td>75</td>
                    <td>
                      <span className="badge badge-warning">Pending</span>
                    </td>
                    <td>2025-08-03</td>
                    <td>
                      <button className="btn btn-sm btn-primary mr-1">
                        View
                      </button>
                      <button className="btn btn-sm btn-warning">Edit</button>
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

export default WorkOrders;
