import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffLedgerController::__invoke
* @see app/Http/Controllers/StaffLedgerController.php:23
* @route '/admin/ledger'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/ledger',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffLedgerController::__invoke
* @see app/Http/Controllers/StaffLedgerController.php:23
* @route '/admin/ledger'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffLedgerController::__invoke
* @see app/Http/Controllers/StaffLedgerController.php:23
* @route '/admin/ledger'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffLedgerController::__invoke
* @see app/Http/Controllers/StaffLedgerController.php:23
* @route '/admin/ledger'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffLedgerController::__invoke
* @see app/Http/Controllers/StaffLedgerController.php:23
* @route '/admin/ledger'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffLedgerController::__invoke
* @see app/Http/Controllers/StaffLedgerController.php:23
* @route '/admin/ledger'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffLedgerController::__invoke
* @see app/Http/Controllers/StaffLedgerController.php:23
* @route '/admin/ledger'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
export const correct = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: correct.url(args, options),
    method: 'post',
})

correct.definition = {
    methods: ["post"],
    url: '/admin/ledger/{entry}/corrections',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
correct.url = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { entry: args }
    }

    if (Array.isArray(args)) {
        args = {
            entry: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        entry: args.entry,
    }

    return correct.definition.url
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
correct.post = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: correct.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
const correctForm = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: correct.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
correctForm.post = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: correct.url(args, options),
    method: 'post',
})

correct.form = correctForm

const ledger = {
    index: Object.assign(index, index),
    correct: Object.assign(correct, correct),
}

export default ledger