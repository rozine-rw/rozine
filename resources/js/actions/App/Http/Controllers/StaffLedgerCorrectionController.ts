import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
const StaffLedgerCorrectionController = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StaffLedgerCorrectionController.url(args, options),
    method: 'post',
})

StaffLedgerCorrectionController.definition = {
    methods: ["post"],
    url: '/admin/ledger/{entry}/corrections',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
StaffLedgerCorrectionController.url = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return StaffLedgerCorrectionController.definition.url
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
StaffLedgerCorrectionController.post = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StaffLedgerCorrectionController.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
const StaffLedgerCorrectionControllerForm = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: StaffLedgerCorrectionController.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLedgerCorrectionController::__invoke
* @see app/Http/Controllers/StaffLedgerCorrectionController.php:30
* @route '/admin/ledger/{entry}/corrections'
*/
StaffLedgerCorrectionControllerForm.post = (args: { entry: string | number } | [entry: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: StaffLedgerCorrectionController.url(args, options),
    method: 'post',
})

StaffLedgerCorrectionController.form = StaffLedgerCorrectionControllerForm

export default StaffLedgerCorrectionController