const button = document.getElementById("convertBtn");
const fileInput = document.getElementById("file");
const progress = document.getElementById("progress");
const status = document.getElementById("status");

// 🔒 ADICIONADO HTTPS
const API_URL = "https://jasper-converter-production.up.railway.app"; 

button.onclick = () => {
    const file = fileInput.files[0];

    if (!file) {
        status.innerText = "⚠️ Selecione um arquivo .jasper primeiro.";
        status.style.color = "#f59e0b";
        return;
    }

    // Reset visual
    status.style.color = "#e5e7eb";
    progress.style.width = "0%";
    status.innerText = "Preparando envio...";
    button.disabled = true; // Evita duplo clique

    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/api/converter`);
    xhr.responseType = "blob"; // Esperamos um arquivo binário

    // 📊 Progresso real
    xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
            const percent = (e.loaded / e.total) * 100;
            progress.style.width = percent + "%";
            status.innerText = `Enviando: ${Math.round(percent)}%`;
        }
    };

    xhr.onload = () => {
        button.disabled = false;

        if (xhr.status === 200) {
            progress.style.width = "100%";
            status.innerText = "✅ Conversão concluída! Baixando...";
            status.style.color = "#22c55e";

            // 🧠 Lógica para pegar o nome original
            const disposition = xhr.getResponseHeader("Content-Disposition");
            let filename = file.name.replace(".jasper", ".jrxml"); // Fallback inteligente

            if (disposition && disposition.includes("filename=")) {
                // Regex para limpar as aspas extras que o Java pode enviar
                filename = disposition.split("filename=")[1].replace(/["']/g, "");
            }

            const blob = xhr.response;
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
        } else {
            // Tratamento de erro quando a resposta é BLOB
            // Precisamos ler o blob para ver a mensagem de erro do Java
            const reader = new FileReader();
            reader.onload = function() {
                status.innerText = "❌ Erro: " + (reader.result || "Falha na conversão");
            }
            reader.readAsText(xhr.response);
            status.style.color = "#ef4444";
            progress.style.width = "0%";
        }
    };

    xhr.onerror = () => {
        button.disabled = false;
        status.innerText = "❌ Erro de conexão. O servidor pode estar offline.";
        status.style.color = "#ef4444";
        progress.style.width = "0%";
    };

    xhr.send(formData);
};