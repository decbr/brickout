CREATE DATABASE IF NOT EXISTS brickout CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE brickout;

CREATE TABLE IF NOT EXISTS players (
    id INT PRIMARY KEY AUTO_INCREMENT,
    discord_id VARCHAR(20) UNIQUE NOT NULL,
    display_name VARCHAR(32) NOT NULL,
    username VARCHAR(32) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS scores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    player_id INT NOT NULL,
    score INT NOT NULL,
    won BOOLEAN NOT NULL DEFAULT FALSE,
    mobile BOOLEAN NOT NULL DEFAULT FALSE,
    inputs MEDIUMTEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT scores_player FOREIGN KEY (player_id) REFERENCES players (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- For a database made before wins were added.
ALTER TABLE scores ADD COLUMN IF NOT EXISTS won BOOLEAN NOT NULL DEFAULT FALSE AFTER score;

-- For a database made before mobile was added. Older scores were all desktop.
ALTER TABLE scores ADD COLUMN IF NOT EXISTS mobile BOOLEAN NOT NULL DEFAULT FALSE AFTER won;

-- For a database made before spectating was added. Older scores have no inputs and can't be watched.
-- MEDIUMTEXT because the 10-minute cap is 72,000 steps, too long for TEXT.
ALTER TABLE scores ADD COLUMN IF NOT EXISTS inputs MEDIUMTEXT NULL AFTER mobile;

-- For a database made before usernames were added. Each player's username is filled in at their next login.
ALTER TABLE players ADD COLUMN IF NOT EXISTS username VARCHAR(32) NULL AFTER display_name;
