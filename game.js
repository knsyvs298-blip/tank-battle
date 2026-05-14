const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

// 游戏状态
let gameRunning = false;
let score = 0;
let lives = 3;

// 玩家坦克
const player = {
    x: 280,
    y: 340,
    width: 40,
    height: 40,
    speed: 3,
    direction: 'up',
    color: '#4CAF50'
};

// 子弹数组
let bullets = [];
let enemyBullets = [];

// 敌人坦克数组
let enemies = [];

// 按键状态
const keys = {};

// 初始化游戏
function initGame() {
    score = 0;
    lives = 3;
    player.x = 280;
    player.y = 340;
    player.direction = 'up';
    bullets = [];
    enemyBullets = [];
    enemies = [];
    spawnEnemies(3);
    updateUI();
}

// 生成敌人
function spawnEnemies(count) {
    for (let i = 0; i < count; i++) {
        enemies.push({
            x: 50 + Math.random() * 500,
            y: 20 + Math.random() * 50,
            width: 40,
            height: 40,
            speed: 1 + Math.random(),
            direction: 'down',
            color: '#e74c3c',
            shootTimer: 0,
            moveTimer: 0
        });
    }
}

// 更新UI
function updateUI() {
    scoreElement.textContent = score;
    livesElement.textContent = lives;
}

// 绘制坦克
function drawTank(tank, isPlayer = false) {
    ctx.save();
    ctx.translate(tank.x + tank.width / 2, tank.y + tank.height / 2);

    // 旋转画布
    switch (tank.direction) {
        case 'up': ctx.rotate(0); break;
        case 'down': ctx.rotate(Math.PI); break;
        case 'left': ctx.rotate(-Math.PI / 2); break;
        case 'right': ctx.rotate(Math.PI / 2); break;
    }

    // 绘制坦克身体
    ctx.fillStyle = tank.color;
    ctx.fillRect(-tank.width / 2, -tank.height / 2, tank.width, tank.height);

    // 绘制坦克履带
    ctx.fillStyle = '#333';
    ctx.fillRect(-tank.width / 2, -tank.height / 2, tank.width / 5, tank.height);
    ctx.fillRect(tank.width / 2 - tank.width / 5, -tank.height / 2, tank.width / 5, tank.height);

    // 绘制炮管
    ctx.fillStyle = isPlayer ? '#2E7D32' : '#c0392b';
    ctx.fillRect(-4, -tank.height / 2 - 15, 8, 15);

    // 绘制炮塔
    ctx.fillStyle = isPlayer ? '#388E3C' : '#d35400';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// 绘制子弹
function drawBullet(bullet, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 4, 0, Math.PI * 2);
    ctx.fill();
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.fillStyle = '#0d1b2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制网格
    ctx.strokeStyle = '#1a2a3a';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    // 绘制玩家子弹
    bullets.forEach(bullet => drawBullet(bullet, '#00ff00'));

    // 绘制敌人子弹
    enemyBullets.forEach(bullet => drawBullet(bullet, '#ff4444'));

    // 绘制敌人
    enemies.forEach(enemy => drawTank(enemy));

    // 绘制玩家
    drawTank(player, true);
}

// 移动玩家
function movePlayer() {
    switch (player.direction) {
        case 'up':
            if (player.y > 0) player.y -= player.speed;
            break;
        case 'down':
            if (player.y < canvas.height - player.height) player.y += player.speed;
            break;
        case 'left':
            if (player.x > 0) player.x -= player.speed;
            break;
        case 'right':
            if (player.x < canvas.width - player.width) player.x += player.speed;
            break;
    }
}

// 移动敌人
function moveEnemies() {
    enemies.forEach(enemy => {
        // 随机改变方向
        enemy.moveTimer++;
        if (enemy.moveTimer > 60 + Math.random() * 60) {
            enemy.moveTimer = 0;
            const directions = ['up', 'down', 'left', 'right'];
            enemy.direction = directions[Math.floor(Math.random() * directions.length)];
        }

        // 移动
        switch (enemy.direction) {
            case 'up':
                if (enemy.y > 0) enemy.y -= enemy.speed;
                else enemy.direction = 'down';
                break;
            case 'down':
                if (enemy.y < canvas.height - enemy.height) enemy.y += enemy.speed;
                else enemy.direction = 'up';
                break;
            case 'left':
                if (enemy.x > 0) enemy.x -= enemy.speed;
                else enemy.direction = 'right';
                break;
            case 'right':
                if (enemy.x < canvas.width - enemy.width) enemy.x += enemy.speed;
                else enemy.direction = 'left';
                break;
        }

        // 射击
        enemy.shootTimer++;
        if (enemy.shootTimer > 100 + Math.random() * 100) {
            enemy.shootTimer = 0;
            shootEnemyBullet(enemy);
        }
    });
}

// 发射子弹
function shootBullet() {
    let bulletX, bulletY, speedX, speedY;

    switch (player.direction) {
        case 'up':
            bulletX = player.x + player.width / 2;
            bulletY = player.y;
            speedX = 0;
            speedY = -5;
            break;
        case 'down':
            bulletX = player.x + player.width / 2;
            bulletY = player.y + player.height;
            speedX = 0;
            speedY = 5;
            break;
        case 'left':
            bulletX = player.x;
            bulletY = player.y + player.height / 2;
            speedX = -5;
            speedY = 0;
            break;
        case 'right':
            bulletX = player.x + player.width;
            bulletY = player.y + player.height / 2;
            speedX = 5;
            speedY = 0;
            break;
    }

    bullets.push({
        x: bulletX,
        y: bulletY,
        speedX: speedX,
        speedY: speedY
    });
}

// 敌人射击
function shootEnemyBullet(enemy) {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    enemyBullets.push({
        x: enemy.x + enemy.width / 2,
        y: enemy.y + enemy.height / 2,
        speedX: (dx / distance) * 3,
        speedY: (dy / distance) * 3
    });
}

// 更新子弹
function updateBullets() {
    // 更新玩家子弹
    bullets = bullets.filter(bullet => {
        bullet.x += bullet.speedX;
        bullet.y += bullet.speedY;
        return bullet.x > 0 && bullet.x < canvas.width && bullet.y > 0 && bullet.y < canvas.height;
    });

    // 更新敌人子弹
    enemyBullets = enemyBullets.filter(bullet => {
        bullet.x += bullet.speedX;
        bullet.y += bullet.speedY;
        return bullet.x > 0 && bullet.x < canvas.width && bullet.y > 0 && bullet.y < canvas.height;
    });
}

// 检测碰撞
function checkCollisions() {
    // 玩家子弹击中敌人
    bullets = bullets.filter(bullet => {
        for (let i = enemies.length - 1; i >= 0; i--) {
            const enemy = enemies[i];
            if (bullet.x > enemy.x && bullet.x < enemy.x + enemy.width &&
                bullet.y > enemy.y && bullet.y < enemy.y + enemy.height) {
                enemies.splice(i, 1);
                score += 100;
                updateUI();

                // 重新生成敌人
                if (enemies.length === 0) {
                    spawnEnemies(3);
                }
                return false;
            }
        }
        return true;
    });

    // 敌人子弹击中玩家
    enemyBullets = enemyBullets.filter(bullet => {
        if (bullet.x > player.x && bullet.x < player.x + player.width &&
            bullet.y > player.y && bullet.y < player.y + player.height) {
            lives--;
            updateUI();
            if (lives <= 0) {
                gameOver();
            }
            return false;
        }
        return true;
    });

    // 敌人撞到玩家
    enemies.forEach(enemy => {
        if (player.x < enemy.x + enemy.width && player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height && player.y + player.height > enemy.y) {
            lives--;
            updateUI();
            if (lives <= 0) {
                gameOver();
            } else {
                // 重置敌人位置
                enemy.x = 50 + Math.random() * 500;
                enemy.y = 20 + Math.random() * 50;
            }
        }
    });
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    alert(`游戏结束！你的得分是: ${score}`);
}

// 游戏主循环
function gameLoop() {
    if (!gameRunning) return;

    movePlayer();
    moveEnemies();
    updateBullets();
    checkCollisions();
    draw();

    requestAnimationFrame(gameLoop);
}

// 键盘事件
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            player.direction = 'up';
            e.preventDefault();
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            player.direction = 'down';
            e.preventDefault();
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            player.direction = 'left';
            e.preventDefault();
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            player.direction = 'right';
            e.preventDefault();
            break;
        case ' ':
            shootBullet();
            e.preventDefault();
            break;
    }
});

// 开始按钮
startBtn.addEventListener('click', () => {
    if (!gameRunning) {
        gameRunning = true;
        initGame();
        gameLoop();
        startBtn.textContent = '游戏中...';
    }
});

// 重新开始按钮
restartBtn.addEventListener('click', () => {
    gameRunning = true;
    initGame();
    gameLoop();
    startBtn.textContent = '游戏中...';
});

// 初始绘制
draw();
draw();