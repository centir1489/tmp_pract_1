const bcrypt = require('bcrypt');
const { UserDataAccess, DetectorDataAccess } = require('../data/database');

class AuthBusinessLogic {
    constructor() {
        this.userData = new UserDataAccess();
    }

    async register(username, password){
        if (!username || !password) {
            return { success: false, error: 'Заполните все поля' };
        }

        if (password.length < 7) {
            return { success: false, error: 'Пароль минимум 7 символа' };
        }

        const existingUser = await this.userData.getUserByUsername(username);
        if (existingUser) {
            return { success: false, error: 'Пользователь уже существует' };
        }

        const user = await this.userData.createUser(username, password);
        return { success: true, user };
    }

    async login(username, password) {
        const user = await this.userData.getUserByUsername(username);
        
        if (!user) {
            return { success: false, error: 'Неверный логин или пароль' };
        }

        const isValid = await bcrypt.compare(password, user.password);
        
        if (!isValid) {
            return { success: false, error: 'Неверный логин или пароль' };
        }

        return { success: true, user };
    }
}

class DetectorBusinessLogic{
    constructor(){
        this.detectorData = new DetectorDataAccess();
    }

    async addDetector(location, type, ownerId){
        if (!location || !type) {
            return { success: false, error: 'Заполните все поля' };
        }

        const detector = await this.detectorData.createDetector(location, type, ownerId);
        return { success: true, detector };
    }

    async getUserDetectors(ownerId) {
        return await this.detectorData.getDetectorsByOwner(ownerId);
    }

    async toggleDetectorStatus(sensorId) {
        const detector = await this.detectorData.getDetectorById(sensorId);
        
        if (!detector) {
            return { success: false, error: 'Датчик не найден' };
        }

        const newStatus = detector.status === 'active' ? 'inactive' : 'active';
        const updatedDetector = await this.detectorData.updateDetectorStatus(sensorId, newStatus);
        
        return { success: true, detector: updatedDetector };
    }

    async updateDetectorValue(sensorId, value){
        const detector = await this.detectorData.getDetectorById(sensorId);
        
        if(!detector){
            return { success: false, error: 'Датчик не найден' };
        }

        const updatedDetector = await this.detectorData.updateDetectorValue(sensorId, value);
        
        let alert = null;
        if(value > 80){
            alert = `Датчик ${detector.location} превысил норму: ${value}`;
        }
        return { success: true, detector: updatedDetector, alert };
    }

    async deleteDetector(sensorId, ownerId) {
        const deleted = await this.detectorData.deleteDetector(sensorId, ownerId);
        if(!deleted){
            return { success: false, error: 'Датчик не найден' };
        }
        return { success: true };
    }
}

module.exports = { AuthBusinessLogic, DetectorBusinessLogic };