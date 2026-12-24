import React, { useState } from "react";
import mammoth from "mammoth";
//import * as pdfjsLib from "pdfjs-dist/webpack";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useTranslation } from "react-i18next";
const AddProductForm = ({ productData, handleChange, setProductData }) => {
  const [file, setFile] = useState(null);
  const { t } = useTranslation("addProduct");

  // Hàm xử lý đọc nội dung file
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const fileType = selectedFile.type;

      // Kiểm tra loại tệp và xử lý tương ứng
      if (fileType === "text/plain") {
        readTextFile(selectedFile);
      } else if (
        fileType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        readDocxFile(selectedFile);
      } else if (fileType === "application/pdf") {
        readPdfFile(selectedFile);
      } else {
        alert("Loại tệp không hỗ trợ");
      }
    }
  };

  // Hàm đọc tệp .txt
  const readTextFile = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      const fileContent = reader.result; // Nội dung của file dưới dạng text
      handleChange({ target: { name: "description", value: fileContent } });
    };
    reader.readAsText(file); // Đọc file dưới dạng văn bản
  };

  // Hàm đọc tệp .docx sử dụng mammoth
  const readDocxFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const arrayBuffer = e.target.result;
      mammoth
        .extractRawText({ arrayBuffer })
        .then((result) => {
          handleChange({
            target: { name: "description", value: result.value },
          });
        })
        .catch((err) => {
          alert("Đọc tệp .docx thất bại");
        });
    };
    reader.readAsArrayBuffer(file); // Đọc file dưới dạng ArrayBuffer
  };

  // Hàm đọc tệp .pdf sử dụng pdfjs-dist
  const readPdfFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const typedArray = new Uint8Array(e.target.result);
      pdfjsLib
        .getDocument(typedArray)
        .promise.then((pdf) => {
          let text = "";
          const totalPages = pdf.numPages;
          const pagesPromises = [];

          for (let i = 1; i <= totalPages; i++) {
            pagesPromises.push(
              pdf.getPage(i).then((page) => {
                return page.getTextContent().then((content) => {
                  content.items.forEach((item) => {
                    text += item.str + " ";
                  });
                });
              })
            );
          }

          Promise.all(pagesPromises).then(() => {
            handleChange({ target: { name: "description", value: text } });
          });
        })
        .catch((err) => {
          alert("Đọc tệp .pdf thất bại");
        });
    };
    reader.readAsArrayBuffer(file); // Đọc file dưới dạng ArrayBuffer
  };

  // Tùy chỉnh modules của React Quill
  const modules = {
    toolbar: [
      [{ header: "1" }, { header: "2" }, { font: [] }],
      [{ list: "ordered" }, { list: "bullet" }],
      ["bold", "italic", "underline"],
      ["link"],
      [{ align: [] }],
      [{ color: [] }, { background: [] }],
      ["image"],
    ],
  };

  return (
    <>
      <div className="mb-4">
        <label
          htmlFor="name"
          className="block text-gray-700 dark:text-gray-200 font-medium mb-2"
        >
          {t("name")}
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={productData.name}
          onChange={handleChange}
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder={t("namePlaceholder")}
        />
      </div>

      <div className="mb-4">
        <label
          htmlFor="description"
          className="block text-gray-700 dark:text-gray-200 font-medium mb-2"
        >
          {t("description")}
        </label>
        <ReactQuill
          id="description"
          name="description"
          value={productData.description}
          theme="snow"
          onChange={(value) => {
            handleChange({
              target: { name: "description", value: value },
            });
          }}
          modules={modules}
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 text-black dark:text-white min-h-[280px] md:min-h-[360px] max-h-[600px] overflow-y-auto"
          placeholder={t("descriptionPlaceholder")}
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t("descriptionUploadHint", "Nhập nhanh mô tả từ file")}
          </p>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            .txt · .docx · .pdf
          </span>
        </div>
        <input
          type="file"
          className="w-full text-gray-500 dark:text-gray-300 font-medium text-sm bg-gray-100 dark:bg-gray-800 file:cursor-pointer cursor-pointer file:border-0 file:py-3 file:px-4 file:mr-4 file:bg-[#2563eb] file:hover:bg-[#1d4ed8] file:text-white rounded"
          accept=".txt, .docx, .pdf"
          onChange={handleFileChange}
        />
      </div>
    </>
  );
};

export default AddProductForm;
