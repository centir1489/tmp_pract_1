const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'pract-1',
    user: 'postgres',
    password: 'ABc324gR!0'
});

class UserDataAccess {
    async createUser(username, password){
        const passwordHash = await bcrypt.hash(password, 10);
        const query = `
            INSERT INTO users (username, password)
            VALUES ($1, $2)
            RETURNING user_id, username
        `;
        const result = await pool.query(query, [username, passwordHash]);
        return result.rows[0];
    }

    async getUserByUsername(username){
        const query = `SELECT * FROM users WHERE username = $1`;
        const result = await pool.query(query, [username]);
        return result.rows[0];
    }

    async getUserById(userId){
        const query = `SELECT user_id, username FROM users WHERE user_id = $1`;
        const result = await pool.query(query, [userId]);
        return result.rows[0];
    }
}

class DetectorDataAccess {
    async createDetector(location, type, ownerId){
        const query = `
            INSERT INTO detectors (location, type, status, value, owner_id)
            VALUES ($1, $2, 'active', 0, $3)
            RETURNING *
        `;
        const result = await pool.query(query, [location, type, ownerId]);
        return result.rows[0];
    }

    async getDetectorsByOwner(ownerId){
        const query = `
            SELECT * FROM detectors 
            WHERE owner_id = $1 
            ORDER BY sensor_id DESC
        `;
        const result = await pool.query(query, [ownerId]);
        return result.rows;
    }

    async getDetectorById(sensorId){
        const query = `SELECT * FROM detectors WHERE sensor_id = $1`;
        const result = await pool.query(query, [sensorId]);
        return result.rows[0];
    }

    async updateDetectorStatus(sensorId, status){
        const query = `
            UPDATE detectors 
            SET status = $1 
            WHERE sensor_id = $2 
            RETURNING *
        `;
        const result = await pool.query(query, [status, sensorId]);
        return result.rows[0];
    }

    async updateDetectorValue(sensorId, value){
        const query = `
            UPDATE detectors 
            SET value = $1 
            WHERE sensor_id = $2 
            RETURNING *
        `;
        const result = await pool.query(query, [value, sensorId]);
        return result.rows[0];
    }

    async deleteDetector(sensorId, ownerId){
        const query = `
            DELETE FROM detectors 
            WHERE sensor_id = $1 AND owner_id = $2 
            RETURNING *
        `;
        const result = await pool.query(query, [sensorId, ownerId]);
        return result.rows[0];
    }
}

module.exports = { pool, UserDataAccess, DetectorDataAccess };