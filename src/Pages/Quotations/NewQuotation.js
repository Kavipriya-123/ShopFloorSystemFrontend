import EditCard from "../../Components/Common/Card";
import { Files } from "lucide-react";
import Table from "../../Components/Common/DynamicTable";

const NewQuotation = () => {
  return (
    <div
      style={{
        paddingTop: "15px",
        paddingBottom: "2px",
        paddingLeft: "15px",
        paddingRight: "15px",
        backgroundColor: "white",
      }}
    >
      <div
        style={{
          paddingLeft: "15px",
          display: "flex",
          justifyContent: "start",
          alignItems: "center",
          backgroundColor: "rgb(12, 99, 127)",
          height: "50px",
        }}
      >
        <Files size={"30px"} color="white"></Files>
        <h4 style={{ color: "white" }}>Sales Quotation</h4>
      </div>
      <div
        style={{
          paddingTop: "10px",
          paddingBottom: "2px",
          //   paddingLeft: "20px",
          //   paddingRight: "20px",
          //   backgroundColor: "gray",
          display: "grid",
          gridTemplateColumns: "auto auto auto",
          gridTemplateRows: "210px 210px",
          columnGap: 15,
          gridRowStart: 1,
          gridRowEnd: 3,
        }}
      >
        <EditCard
          height={200}
          header="Buyer Details"
          gridColumn="1 / 1"
          gridRow="1 / 1"
        ></EditCard>

        <EditCard
          height={200}
          header="Delivery Location"
          gridColumn="2 / 2"
          gridRow="1 / 1"
        ></EditCard>
        <EditCard
          height={410}
          header="Primary Document Details"
          gridColumn="3 / 3"
          gridRow="1 / 2"
        ></EditCard>
        <EditCard
          height={200}
          header="Supplier Details"
          gridColumn="1 / 1"
          gridRow="2 / 2"
        ></EditCard>
        <EditCard
          height={200}
          header="Place Of Supply"
          gridColumn="2 / 2"
          gridRow="2 / 2"
        ></EditCard>
      </div>
      <Table></Table>
    </div>
  );
};

export default NewQuotation;
