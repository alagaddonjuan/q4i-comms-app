// Import the knex library
const knex = require('knex')({
    client: 'sqlite3',
    connection: {
        filename: './reseller.db', // This file will be our database
    },
    useNullAsDefault: true, // Recommended for SQLite
});

// Function to set up the database tables
async function setupDatabase() {
    try {
        // Create 'clients' table if it doesn't exist
        const clientsTableExists = await knex.schema.hasTable('clients');
        if (!clientsTableExists) {
            await knex.schema.createTable('clients', (table) => {
                table.increments('id').primary(); // Auto-incrementing primary key
                table.string('name').notNullable();
                table.string('email').notNullable().unique(); // Add unique email field
                table.string('password').notNullable();      // Add password field
                table.string('api_key').notNullable().unique(); // Each client gets a unique API key
                table.string('ussd_code').nullable().unique();
                table.integer('token_balance').defaultTo(0);
                table.string('sender_id').nullable();
                table.boolean('is_admin').defaultTo(false);
                table.timestamp('created_at').defaultTo(knex.fn.now());
            });
            console.log("Table 'clients' created successfully.");
        }

        const transactionsTableExists = await knex.schema.hasTable('transactions');
if (!transactionsTableExists) {
    await knex.schema.createTable('transactions', (table) => {
        table.increments('id').primary();
        table.integer('client_id').unsigned().references('id').inTable('clients');
        table.string('reference').notNullable().unique();
        table.decimal('amount', 14, 2).notNullable(); // Amount in NGN
        table.integer('tokens_purchased').notNullable();
        table.string('status').defaultTo('Pending'); // e.g., Pending, Success, Failed
        table.timestamp('created_at').defaultTo(knex.fn.now());
    });
    console.log("Table 'transactions' created successfully.");
}

        // Create 'sms_logs' table if it doesn't exist
        const logsTableExists = await knex.schema.hasTable('sms_logs');
        if (!logsTableExists) {
            await knex.schema.createTable('sms_logs', (table) => {
                table.increments('id').primary();
                table.integer('client_id').unsigned().references('id').inTable('clients'); // Foreign key link
                table.string('message_id');
                table.string('cost');
                table.string('status');
                table.timestamp('logged_at').defaultTo(knex.fn.now());
            });
            console.log("Table 'sms_logs' created successfully.");
        }
        // Create 'airtime_logs' table if it doesn't exist
        const airtimeLogsTableExists = await knex.schema.hasTable('airtime_logs');
        if (!airtimeLogsTableExists) {
            await knex.schema.createTable('airtime_logs', (table) => {
                table.increments('id').primary();
                table.integer('client_id').unsigned().references('id').inTable('clients');
                table.string('phone_number').notNullable();
                table.string('amount').notNullable(); // e.g., "NGN 100"
                table.string('request_id').notNullable();
                table.string('status'); // e.g., "Sent", "Failed"
                table.timestamp('logged_at').defaultTo(knex.fn.now());
            });
            console.log("Table 'airtime_logs' created successfully.");
        }
        // -------------------------
        // --- ADD THIS NEW TABLE ---
const ussdLogsTableExists = await knex.schema.hasTable('ussd_logs');
if (!ussdLogsTableExists) {
    await knex.schema.createTable('ussd_logs', (table) => {
        table.increments('id').primary();
        table.integer('client_id').unsigned().references('id').inTable('clients');
        table.string('session_id').notNullable();
        table.string('phone_number').notNullable();
        table.string('final_user_string').nullable(); // Change this from .notNullable()
        table.integer('duration_seconds').nullable();
        table.string('session_cost').nullable(); // The cost FROM Africa's Talking
        table.decimal('client_price', 14, 4).nullable(); // The price WE CHARGE the client
        table.string('status').nullable(); // e.g., "Completed"
        table.timestamp('logged_at').defaultTo(knex.fn.now());
    });
    console.log("Table 'ussd_logs' created successfully.");
}
    } catch (error) {
        console.error('Error setting up database:', error);
    }
}

// Export knex instance and the setup function
module.exports = {
    knex,
    setupDatabase,
};