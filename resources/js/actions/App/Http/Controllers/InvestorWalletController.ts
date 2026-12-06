import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/api/v1/investor/wallet'
*/
const show3c9a2007c468f412440bc67237ebcaa4 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show3c9a2007c468f412440bc67237ebcaa4.url(options),
    method: 'get',
})

show3c9a2007c468f412440bc67237ebcaa4.definition = {
    methods: ["get","head"],
    url: '/api/v1/investor/wallet',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/api/v1/investor/wallet'
*/
show3c9a2007c468f412440bc67237ebcaa4.url = (options?: RouteQueryOptions) => {
    return show3c9a2007c468f412440bc67237ebcaa4.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/api/v1/investor/wallet'
*/
show3c9a2007c468f412440bc67237ebcaa4.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show3c9a2007c468f412440bc67237ebcaa4.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/api/v1/investor/wallet'
*/
show3c9a2007c468f412440bc67237ebcaa4.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show3c9a2007c468f412440bc67237ebcaa4.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/api/v1/investor/wallet'
*/
const show3c9a2007c468f412440bc67237ebcaa4Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show3c9a2007c468f412440bc67237ebcaa4.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/api/v1/investor/wallet'
*/
show3c9a2007c468f412440bc67237ebcaa4Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show3c9a2007c468f412440bc67237ebcaa4.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/api/v1/investor/wallet'
*/
show3c9a2007c468f412440bc67237ebcaa4Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show3c9a2007c468f412440bc67237ebcaa4.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show3c9a2007c468f412440bc67237ebcaa4.form = show3c9a2007c468f412440bc67237ebcaa4Form
/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/investor/wallet'
*/
const show4671c6f2d06d3b1a1756b850eef449a4 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show4671c6f2d06d3b1a1756b850eef449a4.url(options),
    method: 'get',
})

show4671c6f2d06d3b1a1756b850eef449a4.definition = {
    methods: ["get","head"],
    url: '/investor/wallet',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/investor/wallet'
*/
show4671c6f2d06d3b1a1756b850eef449a4.url = (options?: RouteQueryOptions) => {
    return show4671c6f2d06d3b1a1756b850eef449a4.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/investor/wallet'
*/
show4671c6f2d06d3b1a1756b850eef449a4.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show4671c6f2d06d3b1a1756b850eef449a4.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/investor/wallet'
*/
show4671c6f2d06d3b1a1756b850eef449a4.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show4671c6f2d06d3b1a1756b850eef449a4.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/investor/wallet'
*/
const show4671c6f2d06d3b1a1756b850eef449a4Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show4671c6f2d06d3b1a1756b850eef449a4.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/investor/wallet'
*/
show4671c6f2d06d3b1a1756b850eef449a4Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show4671c6f2d06d3b1a1756b850eef449a4.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::show
* @see app/Http/Controllers/InvestorWalletController.php:33
* @route '/investor/wallet'
*/
show4671c6f2d06d3b1a1756b850eef449a4Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show4671c6f2d06d3b1a1756b850eef449a4.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show4671c6f2d06d3b1a1756b850eef449a4.form = show4671c6f2d06d3b1a1756b850eef449a4Form

/**
* Multiple routes resolve to \App\Http\Controllers\InvestorWalletController::show, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `show['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const show = {
    '/api/v1/investor/wallet': show3c9a2007c468f412440bc67237ebcaa4,
    '/investor/wallet': show4671c6f2d06d3b1a1756b850eef449a4,
}

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/api/v1/investor/wallet/statement.{format}'
*/
const statement1a5b5799e6abc9ddd7704d2c3493ed07 = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: statement1a5b5799e6abc9ddd7704d2c3493ed07.url(args, options),
    method: 'get',
})

statement1a5b5799e6abc9ddd7704d2c3493ed07.definition = {
    methods: ["get","head"],
    url: '/api/v1/investor/wallet/statement.{format}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/api/v1/investor/wallet/statement.{format}'
*/
statement1a5b5799e6abc9ddd7704d2c3493ed07.url = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { format: args }
    }

    if (Array.isArray(args)) {
        args = {
            format: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        format: args.format,
    }

    return statement1a5b5799e6abc9ddd7704d2c3493ed07.definition.url
            .replace('{format}', parsedArgs.format.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/api/v1/investor/wallet/statement.{format}'
*/
statement1a5b5799e6abc9ddd7704d2c3493ed07.get = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: statement1a5b5799e6abc9ddd7704d2c3493ed07.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/api/v1/investor/wallet/statement.{format}'
*/
statement1a5b5799e6abc9ddd7704d2c3493ed07.head = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: statement1a5b5799e6abc9ddd7704d2c3493ed07.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/api/v1/investor/wallet/statement.{format}'
*/
const statement1a5b5799e6abc9ddd7704d2c3493ed07Form = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: statement1a5b5799e6abc9ddd7704d2c3493ed07.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/api/v1/investor/wallet/statement.{format}'
*/
statement1a5b5799e6abc9ddd7704d2c3493ed07Form.get = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: statement1a5b5799e6abc9ddd7704d2c3493ed07.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/api/v1/investor/wallet/statement.{format}'
*/
statement1a5b5799e6abc9ddd7704d2c3493ed07Form.head = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: statement1a5b5799e6abc9ddd7704d2c3493ed07.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

statement1a5b5799e6abc9ddd7704d2c3493ed07.form = statement1a5b5799e6abc9ddd7704d2c3493ed07Form
/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/investor/wallet/statement.{format}'
*/
const statement3cf98fdf8207fa62376cda121c4f9f3a = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: statement3cf98fdf8207fa62376cda121c4f9f3a.url(args, options),
    method: 'get',
})

statement3cf98fdf8207fa62376cda121c4f9f3a.definition = {
    methods: ["get","head"],
    url: '/investor/wallet/statement.{format}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/investor/wallet/statement.{format}'
*/
statement3cf98fdf8207fa62376cda121c4f9f3a.url = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { format: args }
    }

    if (Array.isArray(args)) {
        args = {
            format: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        format: args.format,
    }

    return statement3cf98fdf8207fa62376cda121c4f9f3a.definition.url
            .replace('{format}', parsedArgs.format.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/investor/wallet/statement.{format}'
*/
statement3cf98fdf8207fa62376cda121c4f9f3a.get = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: statement3cf98fdf8207fa62376cda121c4f9f3a.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/investor/wallet/statement.{format}'
*/
statement3cf98fdf8207fa62376cda121c4f9f3a.head = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: statement3cf98fdf8207fa62376cda121c4f9f3a.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/investor/wallet/statement.{format}'
*/
const statement3cf98fdf8207fa62376cda121c4f9f3aForm = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: statement3cf98fdf8207fa62376cda121c4f9f3a.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/investor/wallet/statement.{format}'
*/
statement3cf98fdf8207fa62376cda121c4f9f3aForm.get = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: statement3cf98fdf8207fa62376cda121c4f9f3a.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::statement
* @see app/Http/Controllers/InvestorWalletController.php:44
* @route '/investor/wallet/statement.{format}'
*/
statement3cf98fdf8207fa62376cda121c4f9f3aForm.head = (args: { format: string | number } | [format: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: statement3cf98fdf8207fa62376cda121c4f9f3a.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

statement3cf98fdf8207fa62376cda121c4f9f3a.form = statement3cf98fdf8207fa62376cda121c4f9f3aForm

/**
* Multiple routes resolve to \App\Http\Controllers\InvestorWalletController::statement, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `statement['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const statement = {
    '/api/v1/investor/wallet/statement.{format}': statement1a5b5799e6abc9ddd7704d2c3493ed07,
    '/investor/wallet/statement.{format}': statement3cf98fdf8207fa62376cda121c4f9f3a,
}

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/api/v1/investor/wallet/deposits'
*/
const depositae3238b5c3bb70f8cceb8f3faa5c4434 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: depositae3238b5c3bb70f8cceb8f3faa5c4434.url(options),
    method: 'post',
})

depositae3238b5c3bb70f8cceb8f3faa5c4434.definition = {
    methods: ["post"],
    url: '/api/v1/investor/wallet/deposits',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/api/v1/investor/wallet/deposits'
*/
depositae3238b5c3bb70f8cceb8f3faa5c4434.url = (options?: RouteQueryOptions) => {
    return depositae3238b5c3bb70f8cceb8f3faa5c4434.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/api/v1/investor/wallet/deposits'
*/
depositae3238b5c3bb70f8cceb8f3faa5c4434.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: depositae3238b5c3bb70f8cceb8f3faa5c4434.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/api/v1/investor/wallet/deposits'
*/
const depositae3238b5c3bb70f8cceb8f3faa5c4434Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: depositae3238b5c3bb70f8cceb8f3faa5c4434.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/api/v1/investor/wallet/deposits'
*/
depositae3238b5c3bb70f8cceb8f3faa5c4434Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: depositae3238b5c3bb70f8cceb8f3faa5c4434.url(options),
    method: 'post',
})

depositae3238b5c3bb70f8cceb8f3faa5c4434.form = depositae3238b5c3bb70f8cceb8f3faa5c4434Form
/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/investor/wallet/deposits'
*/
const deposit9dabf7c7723af4e74eb0694975135af9 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: deposit9dabf7c7723af4e74eb0694975135af9.url(options),
    method: 'post',
})

deposit9dabf7c7723af4e74eb0694975135af9.definition = {
    methods: ["post"],
    url: '/investor/wallet/deposits',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/investor/wallet/deposits'
*/
deposit9dabf7c7723af4e74eb0694975135af9.url = (options?: RouteQueryOptions) => {
    return deposit9dabf7c7723af4e74eb0694975135af9.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/investor/wallet/deposits'
*/
deposit9dabf7c7723af4e74eb0694975135af9.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: deposit9dabf7c7723af4e74eb0694975135af9.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/investor/wallet/deposits'
*/
const deposit9dabf7c7723af4e74eb0694975135af9Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deposit9dabf7c7723af4e74eb0694975135af9.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::deposit
* @see app/Http/Controllers/InvestorWalletController.php:61
* @route '/investor/wallet/deposits'
*/
deposit9dabf7c7723af4e74eb0694975135af9Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deposit9dabf7c7723af4e74eb0694975135af9.url(options),
    method: 'post',
})

deposit9dabf7c7723af4e74eb0694975135af9.form = deposit9dabf7c7723af4e74eb0694975135af9Form

/**
* Multiple routes resolve to \App\Http\Controllers\InvestorWalletController::deposit, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `deposit['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const deposit = {
    '/api/v1/investor/wallet/deposits': depositae3238b5c3bb70f8cceb8f3faa5c4434,
    '/investor/wallet/deposits': deposit9dabf7c7723af4e74eb0694975135af9,
}

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/api/v1/investor/wallet/withdrawals'
*/
const withdraw5d66adbb47313333c3a9a71120e5ad3a = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: withdraw5d66adbb47313333c3a9a71120e5ad3a.url(options),
    method: 'post',
})

withdraw5d66adbb47313333c3a9a71120e5ad3a.definition = {
    methods: ["post"],
    url: '/api/v1/investor/wallet/withdrawals',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/api/v1/investor/wallet/withdrawals'
*/
withdraw5d66adbb47313333c3a9a71120e5ad3a.url = (options?: RouteQueryOptions) => {
    return withdraw5d66adbb47313333c3a9a71120e5ad3a.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/api/v1/investor/wallet/withdrawals'
*/
withdraw5d66adbb47313333c3a9a71120e5ad3a.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: withdraw5d66adbb47313333c3a9a71120e5ad3a.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/api/v1/investor/wallet/withdrawals'
*/
const withdraw5d66adbb47313333c3a9a71120e5ad3aForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: withdraw5d66adbb47313333c3a9a71120e5ad3a.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/api/v1/investor/wallet/withdrawals'
*/
withdraw5d66adbb47313333c3a9a71120e5ad3aForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: withdraw5d66adbb47313333c3a9a71120e5ad3a.url(options),
    method: 'post',
})

withdraw5d66adbb47313333c3a9a71120e5ad3a.form = withdraw5d66adbb47313333c3a9a71120e5ad3aForm
/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/investor/wallet/withdrawals'
*/
const withdraw82d1289d5a7435036368e0763d63ef40 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: withdraw82d1289d5a7435036368e0763d63ef40.url(options),
    method: 'post',
})

withdraw82d1289d5a7435036368e0763d63ef40.definition = {
    methods: ["post"],
    url: '/investor/wallet/withdrawals',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/investor/wallet/withdrawals'
*/
withdraw82d1289d5a7435036368e0763d63ef40.url = (options?: RouteQueryOptions) => {
    return withdraw82d1289d5a7435036368e0763d63ef40.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/investor/wallet/withdrawals'
*/
withdraw82d1289d5a7435036368e0763d63ef40.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: withdraw82d1289d5a7435036368e0763d63ef40.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/investor/wallet/withdrawals'
*/
const withdraw82d1289d5a7435036368e0763d63ef40Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: withdraw82d1289d5a7435036368e0763d63ef40.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::withdraw
* @see app/Http/Controllers/InvestorWalletController.php:70
* @route '/investor/wallet/withdrawals'
*/
withdraw82d1289d5a7435036368e0763d63ef40Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: withdraw82d1289d5a7435036368e0763d63ef40.url(options),
    method: 'post',
})

withdraw82d1289d5a7435036368e0763d63ef40.form = withdraw82d1289d5a7435036368e0763d63ef40Form

/**
* Multiple routes resolve to \App\Http\Controllers\InvestorWalletController::withdraw, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `withdraw['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const withdraw = {
    '/api/v1/investor/wallet/withdrawals': withdraw5d66adbb47313333c3a9a71120e5ad3a,
    '/investor/wallet/withdrawals': withdraw82d1289d5a7435036368e0763d63ef40,
}

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
const moveSaleProceeds3855996b798792288a8feba27df0a3ad = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: moveSaleProceeds3855996b798792288a8feba27df0a3ad.url(options),
    method: 'post',
})

moveSaleProceeds3855996b798792288a8feba27df0a3ad.definition = {
    methods: ["post"],
    url: '/api/v1/investor/wallet/sale-proceeds/transfers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
moveSaleProceeds3855996b798792288a8feba27df0a3ad.url = (options?: RouteQueryOptions) => {
    return moveSaleProceeds3855996b798792288a8feba27df0a3ad.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
moveSaleProceeds3855996b798792288a8feba27df0a3ad.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: moveSaleProceeds3855996b798792288a8feba27df0a3ad.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
const moveSaleProceeds3855996b798792288a8feba27df0a3adForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: moveSaleProceeds3855996b798792288a8feba27df0a3ad.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/api/v1/investor/wallet/sale-proceeds/transfers'
*/
moveSaleProceeds3855996b798792288a8feba27df0a3adForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: moveSaleProceeds3855996b798792288a8feba27df0a3ad.url(options),
    method: 'post',
})

moveSaleProceeds3855996b798792288a8feba27df0a3ad.form = moveSaleProceeds3855996b798792288a8feba27df0a3adForm
/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/investor/wallet/sale-proceeds/transfers'
*/
const moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.url(options),
    method: 'post',
})

moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.definition = {
    methods: ["post"],
    url: '/investor/wallet/sale-proceeds/transfers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/investor/wallet/sale-proceeds/transfers'
*/
moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.url = (options?: RouteQueryOptions) => {
    return moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/investor/wallet/sale-proceeds/transfers'
*/
moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/investor/wallet/sale-proceeds/transfers'
*/
const moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfaForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::moveSaleProceeds
* @see app/Http/Controllers/InvestorWalletController.php:80
* @route '/investor/wallet/sale-proceeds/transfers'
*/
moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfaForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.url(options),
    method: 'post',
})

moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa.form = moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfaForm

/**
* Multiple routes resolve to \App\Http\Controllers\InvestorWalletController::moveSaleProceeds, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `moveSaleProceeds['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const moveSaleProceeds = {
    '/api/v1/investor/wallet/sale-proceeds/transfers': moveSaleProceeds3855996b798792288a8feba27df0a3ad,
    '/investor/wallet/sale-proceeds/transfers': moveSaleProceeds813d54373bac395c7ca23ff3cac1ccfa,
}

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/api/v1/investor/wallet-operations/{request_id}'
*/
const operationb23efe0fdae3213a4d89cbf03d1b2cc1 = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: operationb23efe0fdae3213a4d89cbf03d1b2cc1.url(args, options),
    method: 'get',
})

operationb23efe0fdae3213a4d89cbf03d1b2cc1.definition = {
    methods: ["get","head"],
    url: '/api/v1/investor/wallet-operations/{request_id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/api/v1/investor/wallet-operations/{request_id}'
*/
operationb23efe0fdae3213a4d89cbf03d1b2cc1.url = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { request_id: args }
    }

    if (Array.isArray(args)) {
        args = {
            request_id: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        request_id: args.request_id,
    }

    return operationb23efe0fdae3213a4d89cbf03d1b2cc1.definition.url
            .replace('{request_id}', parsedArgs.request_id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/api/v1/investor/wallet-operations/{request_id}'
*/
operationb23efe0fdae3213a4d89cbf03d1b2cc1.get = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: operationb23efe0fdae3213a4d89cbf03d1b2cc1.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/api/v1/investor/wallet-operations/{request_id}'
*/
operationb23efe0fdae3213a4d89cbf03d1b2cc1.head = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: operationb23efe0fdae3213a4d89cbf03d1b2cc1.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/api/v1/investor/wallet-operations/{request_id}'
*/
const operationb23efe0fdae3213a4d89cbf03d1b2cc1Form = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: operationb23efe0fdae3213a4d89cbf03d1b2cc1.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/api/v1/investor/wallet-operations/{request_id}'
*/
operationb23efe0fdae3213a4d89cbf03d1b2cc1Form.get = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: operationb23efe0fdae3213a4d89cbf03d1b2cc1.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/api/v1/investor/wallet-operations/{request_id}'
*/
operationb23efe0fdae3213a4d89cbf03d1b2cc1Form.head = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: operationb23efe0fdae3213a4d89cbf03d1b2cc1.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

operationb23efe0fdae3213a4d89cbf03d1b2cc1.form = operationb23efe0fdae3213a4d89cbf03d1b2cc1Form
/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/investor/wallet-operations/{request_id}'
*/
const operationb844d10b7ae7ce79217f9292aff548a8 = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: operationb844d10b7ae7ce79217f9292aff548a8.url(args, options),
    method: 'get',
})

operationb844d10b7ae7ce79217f9292aff548a8.definition = {
    methods: ["get","head"],
    url: '/investor/wallet-operations/{request_id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/investor/wallet-operations/{request_id}'
*/
operationb844d10b7ae7ce79217f9292aff548a8.url = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { request_id: args }
    }

    if (Array.isArray(args)) {
        args = {
            request_id: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        request_id: args.request_id,
    }

    return operationb844d10b7ae7ce79217f9292aff548a8.definition.url
            .replace('{request_id}', parsedArgs.request_id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/investor/wallet-operations/{request_id}'
*/
operationb844d10b7ae7ce79217f9292aff548a8.get = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: operationb844d10b7ae7ce79217f9292aff548a8.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/investor/wallet-operations/{request_id}'
*/
operationb844d10b7ae7ce79217f9292aff548a8.head = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: operationb844d10b7ae7ce79217f9292aff548a8.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/investor/wallet-operations/{request_id}'
*/
const operationb844d10b7ae7ce79217f9292aff548a8Form = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: operationb844d10b7ae7ce79217f9292aff548a8.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/investor/wallet-operations/{request_id}'
*/
operationb844d10b7ae7ce79217f9292aff548a8Form.get = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: operationb844d10b7ae7ce79217f9292aff548a8.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorWalletController::operation
* @see app/Http/Controllers/InvestorWalletController.php:88
* @route '/investor/wallet-operations/{request_id}'
*/
operationb844d10b7ae7ce79217f9292aff548a8Form.head = (args: { request_id: string | number } | [request_id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: operationb844d10b7ae7ce79217f9292aff548a8.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

operationb844d10b7ae7ce79217f9292aff548a8.form = operationb844d10b7ae7ce79217f9292aff548a8Form

/**
* Multiple routes resolve to \App\Http\Controllers\InvestorWalletController::operation, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `operation['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const operation = {
    '/api/v1/investor/wallet-operations/{request_id}': operationb23efe0fdae3213a4d89cbf03d1b2cc1,
    '/investor/wallet-operations/{request_id}': operationb844d10b7ae7ce79217f9292aff548a8,
}

const InvestorWalletController = { show, statement, deposit, withdraw, moveSaleProceeds, operation }

export default InvestorWalletController