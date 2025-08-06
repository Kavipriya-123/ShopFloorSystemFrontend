// import React, { useState } from "react";
// import {
//   Modal,
//   Form,
//   Input,
//   Button,
//   Space,
//   Typography,
//   Select,
//   DatePicker,
//   message,
// } from "antd";
// import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
// import axios from "axios";
// import dayjs from "dayjs";

// const { Text } = Typography;
// const { TextArea } = Input;
// const { Option } = Select;

// const ReviewApprovalModal = ({
//   visible,
//   onCancel,
//   enquiry,
//   onApprovalSuccess,
// }) => {
//   const [form] = Form.useForm();
//   const [loading, setLoading] = useState(false);

//   const handleApprove = async () => {
//     try {
//       setLoading(true);
//       // Call your API to approve the review
//       await axios.put(`http://localhost:8090/reviews/${enquiry.EnquiryNumber}/status`, {
//         status: "Approved",
//       });
//       message.success("Review approved successfully");
//       onApprovalSuccess(enquiry.EnquiryNumber);
//       onCancel();
//     } catch (error) {
//       message.error("Failed to approve review");
//       console.error("Error approving review:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Modal
//       title={
//         <Space>
//           <Text strong style={{ fontSize: 18 }}>
//             Review Approval
//           </Text>
//           <Text type="secondary">Enquiry #{enquiry.EnquiryNumber}</Text>
//         </Space>
//       }
//       visible={visible}
//       onCancel={onCancel}
//       footer={[
//         <Button
//           key="cancel"
//           icon={<CloseOutlined />}
//           onClick={onCancel}
//           disabled={loading}
//         >
//           Cancel
//         </Button>,
//         <Button
//           key="approve"
//           type="primary"
//           icon={<CheckOutlined />}
//           loading={loading}
//           onClick={handleApprove}
//         >
//           Approve
//         </Button>,
//       ]}
//       width={700}
//     >
//       <Form form={form} layout="vertical">
//         <Form.Item
//           label="Product Description"
//           name="productDescription"
//           initialValue={enquiry.ProductDescription}
//         >
//           <TextArea rows={3} readOnly />
//         </Form.Item>

//         <Form.Item
//           label="Current Review Status"
//           name="reviewStatus"
//           initialValue={enquiry.ReviewId}
//         >
//           <Input readOnly />
//         </Form.Item>

//         <Form.Item
//           label="Quotation Reference"
//           name="quotationReference"
//           initialValue={enquiry.QuatationReference}
//         >
//           <Input readOnly />
//         </Form.Item>

//         <Form.Item label="Approval Date" name="approvalDate">
//           <DatePicker
//             style={{ width: "100%" }}
//             disabledDate={(current) => current && current < dayjs().startOf("day")}
//           />
//         </Form.Item>

//         <Form.Item label="Approval Notes" name="approvalNotes">
//           <TextArea rows={2} placeholder="Enter any approval notes" />
//         </Form.Item>
//       </Form>
//     </Modal>
//   );
// };

// export default ReviewApprovalModal;