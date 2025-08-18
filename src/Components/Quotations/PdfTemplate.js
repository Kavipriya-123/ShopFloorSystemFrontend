import { TableHead } from "@mui/material";
import logo from "../../Assets/logo.png";
// Removed incorrect Table import from lucide-react

const PDFTemplate = () => {
  return (
    <div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto",
          gridTemplateRows: "200px 200px 200px 500px",
          border: "2px solid rgb(0,0,0)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "auto auto auto",
            gridTemplateRows: "auto",
            padding: "15px",
          }}
        >
          <img src={logo}></img>
          <span>
            <div style={{ fontSize: "130%", fontWeight: "bold" }}>
              Velankani Information Systems
              <br />
              Private Limited-Projects
            </div>
            #43, Electronics City,
            <br />
            Phase 1, Hosur Main Road,
            <br />
            Bengaluru, Karnataka 560100
            <br />
            India
            <br />
            GSTIN 29AABCV0552G1ZF
          </span>
          <h1
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "end",
            }}
          >
            Sales Quotation
          </h1>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "50% 50%",
            // border: "1px solid rgb(0,0,0)",
            borderTop: "1px solid rgb(0,0,0)",
            borderBottom: "1px solid rgb(0,0,0)",
            // padding: "15px",
            paddingLeft: "15px",
            paddingRight: "15px",
          }}
        >
          <span style={{ borderRight: "1px solid rgb(0,0,0)" }}>
            <h1>Quotation info</h1>
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
          </span>
          <span style={{ paddingLeft: "15px" }}>
            <h1>Quotation info</h1>
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "50% 50%",
            // border: "1px solid rgb(0,0,0)",
            // borderTop: "1px solid rgb(0,0,0)",
            borderBottom: "1px solid rgb(0,0,0)",
            // padding: "15px",
            paddingLeft: "15px",
            paddingRight: "15px",
          }}
        >
          <span style={{ borderRight: "1px solid rgb(0,0,0)" }}>
            <h1>Supplier info</h1>
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
          </span>
          <span style={{ paddingLeft: "15px" }}>
            <h1>Customer info</h1>
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
            Hakjdbjaksbgjkbsjfakasj
            <br />
          </span>
        </div>
      </div>
    </div>
  );
};

export default PDFTemplate;
