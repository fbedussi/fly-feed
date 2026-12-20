import { doc, setDoc } from "firebase/firestore";
import { Component } from "solid-js";
import { convertOpmlToJson, parseXml, readFile } from "../libs/files";
import { FileUploadIcon } from "../styleguide";
import { db } from "../backend/init";
import { user } from "../state";
import styles from "./ImportButton.module.css";

const ImportButton: Component = () => {
  return (
    <label class={["btn", "outlined", styles.container]}>
      <input
        style={{ display: "none" }}
        accept=".xml"
        type="file"
        onChange={async (e) => {
          const userId = user()?.id;

          if (!userId) {
            return alert("missing user id");
          }
          const selectedFile = e.currentTarget.files && e.currentTarget.files[0];
          const dataTxt = await readFile(selectedFile);
          const dataDoc = parseXml(dataTxt);
          const subscriptions = convertOpmlToJson(dataDoc);
          await setDoc(doc(db, "subscriptions", userId), { userId, ...subscriptions });
        }}
      />
      <button class="full-width">
        <FileUploadIcon /> Import
      </button>
    </label>
  );
};

export default ImportButton;
