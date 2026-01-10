// Referências aos elementos
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file');
const progressSection = document.getElementById('progress-section');
const progressBar = document.getElementById('progress');
const statusText = document.getElementById('status');

// 🔁 URL do backend (Certifique-se que está correta)
const API_URL = "https://jasper-converter-production.up.railway.app";

// --- Funcionalidade Drag & Drop ---

// Previne comportamentos padrão do navegador ao arrastar arquivos
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
    document.body.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

// Adiciona efeito visual quando o arquivo está sobre a área
['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, highlight, false);
});

['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, unhighlight, false);
});

function highlight(e) {
    dropZone.classList.add('dragover');
}

function unhighlight(e) {
    dropZone.classList.remove('dragover');
}

// Lida com o arquivo solto
dropZone.addEventListener('drop', handleDrop, false);

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles(files);
}

// Lida com o clique na área de upload
dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', function() {
    handleFiles(this.files);
});


// --- Lógica Principal de Upload ---

function handleFiles(files) {
    if (files.length === 0) return;
    
    const file = files[0];
    uploadFile(file);
}

function uploadFile(file) {
    // Reseta a interface
    progressSection.classList.remove('hidden');
    progressBar.style.width = '0%';
    statusText.innerText = `Preparando: ${file.name}...`;
    statusText.className = 'status-text'; // Reseta cores
    
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/api/converter`);
    xhr.responseType = "blob";

    // Progresso de upload
    xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
            const percent = (e.loaded / e.total) * 100;
            progressBar.style.width = percent + "%";
            statusText.innerText = `Enviando: ${Math.round(percent)}%`;
        }
    };

    xhr.onload = () => {
        if (xhr.status === 200) {
            progressBar.style.width = "100%";
            statusText.innerText = "Conversão concluída! Iniciando download.";
            statusText.classList.add('status-success');

            // Lógica de download
            const disposition = xhr.getResponseHeader("Content-Disposition");
            let filename = file.name.replace(".jasper", ".jrxml");

            if (disposition && disposition.includes("filename=")) {
                filename = disposition.split("filename=")[1].replace(/["']/g, "");
            }

            const blob = xhr.response;
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();

            // Esconde a barra após alguns segundos
            setTimeout(() => {
                progressSection.classList.add('hidden');
                progressBar.style.width = '0%';
            }, 5000);

        } else {
            handleError(xhr);
        }
    };

    xhr.onerror = () => {
        statusText.innerText = "Erro crítico de conexão com o servidor.";
        statusText.classList.add('status-error');
        progressBar.style.width = "0%";
    };

    xhr.send(formData);
}

function handleError(xhr) {
    progressBar.style.width = "0%";
    statusText.classList.add('status-error');

    if (xhr.status === 400) {
         statusText.innerText = "Erro: Arquivo inválido (não é um .jasper).";
    } else {
        // Tenta ler o erro se for um blob
        const reader = new FileReader();
        reader.onload = function() {
             statusText.innerText = "Erro no servidor: Falha na conversão.";
        }
        reader.readAsText(xhr.response);
    }
}