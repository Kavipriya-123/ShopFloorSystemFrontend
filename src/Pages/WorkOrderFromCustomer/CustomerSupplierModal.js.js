import React from "react";
import { Modal, Card, Typography } from "antd";
import { UserOutlined, ShopOutlined } from "@ant-design/icons";

const { Text } = Typography;

const CustomerSupplierListModal = ({
  visible,
  title,
  data,
  onSelect,
  onCancel,
  type,
}) => (
  <Modal
    open={visible}
    title={title}
    onCancel={onCancel}
    footer={null}
    width={500}
    centered
  >
    <div style={{ maxHeight: 350, overflowY: "auto" }}>
      {data.length ? (
        data.map((item) => (
          <Card
            key={type === "customer" ? item.CustomerId : item.SupplierId}
            hoverable
            style={{ marginBottom: 10, cursor: "pointer" }}
            onClick={() => onSelect(item)}
            size="small"
          >
            <b>{type === "customer" ? item.CustomerName : item.SupplierName}</b>
            <br />
            <Text type="secondary">
              {type === "customer"
                ? item.Email || "No email"
                : item.SupplierCompanyName || ""}
            </Text>
            <br />
            <Text type="secondary">
              {type === "customer"
                ? item.ContactNumber
                : item.ContactNumber}
            </Text>
            <br />
            <Text type="secondary">
              {type === "customer"
                ? item.CustomerLocation
                : item.SupplierLocation}
            </Text>
          </Card>
        ))
      ) : (
        <Text type="secondary">
          No {type === "customer" ? "customers" : "suppliers"} found.
        </Text>
      )}
    </div>
  </Modal>
);

export default CustomerSupplierListModal;