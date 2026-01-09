const button = document.getElementById("convertBtn");
const fileInput = document.getElementById("file");
const progress = document.getElementById("progress");
const status = document.getElementById("status");

// 🔁 URL do backend (Railway)
const API_URL = "jasper-converter-production.up.railway.app";

button.onclick = () => {
    const file = fileInput.files[0];

    if (!file) {
        alert("Selecione um arquivo .jasper");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    progress.style.width = "0%";
    status.innerText = "Enviando arquivo...";

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/api/converter`);
    xhr.responseType = "blob";

    // 📊 Progresso de upload
    xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
            const percent = (e.loaded / e.total) * 100;
            progress.style.width = percent + "%";
        }
    };

    xhr.onload = () => {
        if (xhr.status === 200) {
            progress.style.width = "100%";
            status.innerText = "Conversão concluída";

            // 🧠 Descobrir nome do arquivo pelo header
            const disposition = xhr.getResponseHeader("Content-Disposition");
            let filename = "convertido.jrxml";

            if (disposition && disposition.includes("filename=")) {
                filename = disposition
                    .split("filename=")[1]
                    .replace(/"/g, "");
            }

            const blob = xhr.response;
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            link.click();
        } else {
            status.innerText = "Erro na conversão";
        }
    };

    xhr.onerror = () => {
        status.innerText = "Erro de conexão com o servidor";
    };

    xhr.send(formData);
};
