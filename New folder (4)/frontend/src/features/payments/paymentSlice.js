import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { paymentApi } from '../../services/paymentApi';

export const fetchPaymentLogs = createAsyncThunk('payments/logs', async (params) => {
  const res = await paymentApi.getLogs(params);
  return res.data.data;
});

export const fetchInvoices = createAsyncThunk('payments/invoices', async (page = 1) => {
  const res = await paymentApi.getInvoices(page);
  return res.data.data;
});

export const fetchSubscriptionPlans = createAsyncThunk('payments/plans', async () => {
  const res = await paymentApi.getPlans();
  return res.data.data;
});

export const fetchSubscriptions = createAsyncThunk('payments/subs', async () => {
  const res = await paymentApi.getSubscriptions();
  return res.data.data;
});

export const createSubscription = createAsyncThunk('payments/createSub', async (planId, { rejectWithValue }) => {
  try {
    const res = await paymentApi.createSubscription(planId);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const initiateOrderPayment = createAsyncThunk('payments/initiateOrder', async (payload, { rejectWithValue }) => {
  try {
    const res = await paymentApi.initiateOrder(payload);
    return res.data.data;
  } catch (err) {
    // apiClient interceptor already unwraps error.response.data, so err is the response data object
    // or a plain Error. Extract the message correctly.
    const message = err?.message || (typeof err === 'string' ? err : 'Payment initiation failed');
    console.error('[initiateOrderPayment] Error:', err);
    return rejectWithValue(message);
  }
});

export const verifySubscription = createAsyncThunk('payments/verifySub', async (payload, { rejectWithValue }) => {
  try {
    const res = await paymentApi.verifySubscription(payload);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const cancelSubscription = createAsyncThunk('payments/cancelSub', async (id) => {
  const res = await paymentApi.cancelSubscription(id);
  return res.data.data;
});

export const verifyOrderPayment = createAsyncThunk('payments/verifyOrder', async (payload) => {
  const res = await paymentApi.verifyOrder(payload);
  return res.data.data;
});

import { paymentMethodApi } from '../../services/paymentMethodApi';

export const fetchPaymentHistory = createAsyncThunk('payments/fetchHistory', async (status, { rejectWithValue }) => {
  try {
    const res = await paymentApi.getPaymentHistory(status);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const fetchPaymentMethods = createAsyncThunk('payments/fetchMethods', async (_, { rejectWithValue }) => {
  try {
    const res = await paymentMethodApi.getPaymentMethods();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const addPaymentMethod = createAsyncThunk('payments/addMethod', async (payload, { rejectWithValue }) => {
  try {
    const res = await paymentMethodApi.addPaymentMethod(payload);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const deletePaymentMethod = createAsyncThunk('payments/deleteMethod', async (id, { rejectWithValue }) => {
  try {
    const res = await paymentMethodApi.deletePaymentMethod(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const setDefaultPaymentMethod = createAsyncThunk('payments/setDefaultMethod', async (id, { rejectWithValue }) => {
  try {
    const res = await paymentMethodApi.setDefaultPaymentMethod(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err);
  }
});

const paymentSlice = createSlice({
  name: 'payments',
  initialState: {
    logs: [],
    logsPagination: {},
    invoices: [],
    invoicesPagination: {},
    plans: [],
    subscriptions: [],
    paymentMethods: [],
    paymentHistory: [],
    lastInvoice: null,
    loading: false
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPaymentLogs.fulfilled, (state, action) => {
        state.logs = action.payload.logs;
        state.logsPagination = { total: action.payload.total, pages: action.payload.pages };
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.invoices = action.payload.invoices;
        state.invoicesPagination = { total: action.payload.total, pages: action.payload.pages };
      })
      .addCase(fetchSubscriptionPlans.fulfilled, (state, action) => {
        state.plans = action.payload;
      })
      .addCase(fetchSubscriptions.fulfilled, (state, action) => {
        state.subscriptions = action.payload;
      })
      .addCase(verifyOrderPayment.fulfilled, (state, action) => {
        state.lastInvoice = action.payload.invoice;
      })
      .addCase(verifySubscription.fulfilled, (state, action) => {
        state.lastInvoice = action.payload.invoice;
      })
      .addCase(fetchPaymentHistory.fulfilled, (state, action) => {
        state.paymentHistory = action.payload;
      })
      .addCase(fetchPaymentMethods.fulfilled, (state, action) => {
        state.paymentMethods = action.payload;
      })
      .addCase(addPaymentMethod.fulfilled, (state, action) => {
        state.paymentMethods = action.payload;
      })
      .addCase(deletePaymentMethod.fulfilled, (state, action) => {
        state.paymentMethods = action.payload;
      })
      .addCase(setDefaultPaymentMethod.fulfilled, (state, action) => {
        state.paymentMethods = action.payload;
      });
  }
});

export default paymentSlice.reducer;
