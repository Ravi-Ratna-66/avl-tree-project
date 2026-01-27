/* ================= NODE CLASS ================= */
class Node {
    constructor(data) {
        this.data = data;
        this.left = null;
        this.right = null;
        this.height = 1;
        this.x = 0;
        this.y = 0;
    }
}

/* ================= GLOBALS ================= */
let root = null;
let searchKey = null;

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

document.querySelector(".insert").onclick = insertValue;
document.querySelector(".delete").onclick = deleteValue;
document.querySelector(".search").onclick = searchValue;

/* ================= AVL UTILITIES ================= */
const height = n => n ? n.height : 0;

const updateHeight = n =>
    n.height = 1 + Math.max(height(n.left), height(n.right));

const balanceFactor = n =>
    n ? height(n.left) - height(n.right) : 0;

/* ================= ROTATIONS ================= */
function rightRotate(y) {
    const x = y.left;
    const T2 = x.right;

    x.right = y;
    y.left = T2;

    updateHeight(y);
    updateHeight(x);

    return x;
}

function leftRotate(x) {
    const y = x.right;
    const T2 = y.left;

    y.left = x;
    x.right = T2;

    updateHeight(x);
    updateHeight(y);

    return y;
}

/* ================= INSERT ================= */
function insert(node, value) {
    if (!node) return new Node(value);

    if (value < node.data)
        node.left = insert(node.left, value);
    else if (value > node.data)
        node.right = insert(node.right, value);
    else
        return node;

    updateHeight(node);
    const bf = balanceFactor(node);

    if (bf > 1 && value < node.left.data) return rightRotate(node);
    if (bf < -1 && value > node.right.data) return leftRotate(node);
    if (bf > 1 && value > node.left.data) {
        node.left = leftRotate(node.left);
        return rightRotate(node);
    }
    if (bf < -1 && value < node.right.data) {
        node.right = rightRotate(node.right);
        return leftRotate(node);
    }

    return node;
}

/* ================= DELETE ================= */
function minValueNode(node) {
    while (node.left) node = node.left;
    return node;
}

function deleteNode(node, value) {
    if (!node) return node;

    if (value < node.data)
        node.left = deleteNode(node.left, value);
    else if (value > node.data)
        node.right = deleteNode(node.right, value);
    else {
        if (!node.left || !node.right)
            node = node.left || node.right;
        else {
            let temp = minValueNode(node.right);
            node.data = temp.data;
            node.right = deleteNode(node.right, temp.data);
        }
    }

    if (!node) return node;

    updateHeight(node);
    return rebalanceAfterDelete(node);
}

function rebalanceAfterDelete(node) {
    const bf = balanceFactor(node);

    if (bf > 1 && balanceFactor(node.left) >= 0) return rightRotate(node);
    if (bf > 1 && balanceFactor(node.left) < 0) {
        node.left = leftRotate(node.left);
        return rightRotate(node);
    }
    if (bf < -1 && balanceFactor(node.right) <= 0) return leftRotate(node);
    if (bf < -1 && balanceFactor(node.right) > 0) {
        node.right = rightRotate(node.right);
        return leftRotate(node);
    }
    return node;
}

/* ================= POSITIONING ================= */
function setPositions(node, x, y, gap) {
    if (!node) return;
    node.x = x;
    node.y = y;

    setPositions(node.left, x - gap, y + 80, gap / 1.8);
    setPositions(node.right, x + gap, y + 80, gap / 1.8);
}

/* ================= DRAW ================= */
function drawTree(node) {
    if (!node) return;

    if (node.left) {
        drawLine(node, node.left);
        drawTree(node.left);
    }
    if (node.right) {
        drawLine(node, node.right);
        drawTree(node.right);
    }
    drawNode(node);
}

function drawLine(a, b) {
    ctx.strokeStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
}

function drawNode(node) {
    ctx.beginPath();
    ctx.arc(node.x, node.y, 22, 0, Math.PI * 2);
    ctx.fillStyle = node.data === searchKey ? "#facc15" : "#6366f1";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 15;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#000";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(node.data, node.x, node.y - 4);
    ctx.font = "10px Arial";
    ctx.fillText(node.height, node.x, node.y + 10);
}

/* ================= UI ================= */
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!root) return;
    setPositions(root, canvas.width / 2, 60, 220);
    drawTree(root);
}

function insertValue() {
    const v = +value.value;
    if (!isNaN(v)) {
        root = insert(root, v);
        searchKey = null;
        render();
    }
}

function deleteValue() {
    const v = +value.value;
    if (!isNaN(v)) {
        root = deleteNode(root, v);
        searchKey = null;
        render();
    }
}

function searchValue() {
    searchKey = +value.value;
    render();
}
