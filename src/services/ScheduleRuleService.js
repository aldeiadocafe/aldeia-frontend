import { API_BASE_URL } from '../config/constant'
import axios from 'axios';

const REST_API_BASE_URL = API_BASE_URL + 'schedulesrule';

export const getAllSchedulesRules = () => axios.get(REST_API_BASE_URL);

export const createScheduleRule = (scheduleRule) => axios.post(REST_API_BASE_URL, scheduleRule);

export const getScheduleRuleById = (scheduleRuleId) => axios.get(REST_API_BASE_URL + '/' + scheduleRuleId);

export const updateScheduleRule = (scheduleRuleId, scheduleRule) => axios.put(REST_API_BASE_URL + '/' + scheduleRuleId, scheduleRule);

export const deleteScheduleRule = (scheduleRuleId) => axios.delete(REST_API_BASE_URL + '/' + scheduleRuleId);

export const saveAllRule = (scheduleRule) => axios.post(REST_API_BASE_URL + '/saveRule', scheduleRule);
