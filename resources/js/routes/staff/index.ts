import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import audit from './audit'
import disbursements from './disbursements'
import applications from './applications'
import notes from './notes'
import tasks from './tasks'
import search from './search'
import audits from './audits'
import reports from './reports'
import policies from './policies'
import sections from './sections'
import accounts from './accounts'
import partnerPay from './partner-pay'
import investors from './investors'
import users from './users'
import institutions from './institutions'
import businesses from './businesses'
import auditors from './auditors'
import staff from './staff'
import events from './events'
import reconciliation from './reconciliation'
import messaging from './messaging'
import ledger from './ledger'
import exceptions from './exceptions'
import secondary from './secondary'
import platform from './platform'
import legalTexts from './legal-texts'
import primaryMarket from './primary-market'
import marketBalance from './market-balance'
import payments from './payments'
import repayments from './repayments'
import arrears from './arrears'
import coverage from './coverage'
import accessRequests from './access-requests'
import complaints from './complaints'
import systemHealth from './system-health'
import mapPerks from './map-perks'
import raiseFlow from './raise-flow'
import sandboxMeasures from './sandbox-measures'
import personalData from './personal-data'
import roleApplications from './role-applications'
import investorVerifications from './investor-verifications'
import stagingMailTesters from './staging-mail-testers'
import changes from './changes'
/**
* @see \App\Http\Controllers\StaffDashboardController::__invoke
* @see app/Http/Controllers/StaffDashboardController.php:27
* @route '/admin/dashboard'
*/
export const dashboard = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})

dashboard.definition = {
    methods: ["get","head"],
    url: '/admin/dashboard',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffDashboardController::__invoke
* @see app/Http/Controllers/StaffDashboardController.php:27
* @route '/admin/dashboard'
*/
dashboard.url = (options?: RouteQueryOptions) => {
    return dashboard.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffDashboardController::__invoke
* @see app/Http/Controllers/StaffDashboardController.php:27
* @route '/admin/dashboard'
*/
dashboard.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffDashboardController::__invoke
* @see app/Http/Controllers/StaffDashboardController.php:27
* @route '/admin/dashboard'
*/
dashboard.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: dashboard.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffDashboardController::__invoke
* @see app/Http/Controllers/StaffDashboardController.php:27
* @route '/admin/dashboard'
*/
const dashboardForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffDashboardController::__invoke
* @see app/Http/Controllers/StaffDashboardController.php:27
* @route '/admin/dashboard'
*/
dashboardForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffDashboardController::__invoke
* @see app/Http/Controllers/StaffDashboardController.php:27
* @route '/admin/dashboard'
*/
dashboardForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

dashboard.form = dashboardForm

const staffNamespace = {
    audit: Object.assign(audit, audit),
    disbursements: Object.assign(disbursements, disbursements),
    applications: Object.assign(applications, applications),
    notes: Object.assign(notes, notes),
    tasks: Object.assign(tasks, tasks),
    search: Object.assign(search, search),
    audits: Object.assign(audits, audits),
    reports: Object.assign(reports, reports),
    policies: Object.assign(policies, policies),
    sections: Object.assign(sections, sections),
    accounts: Object.assign(accounts, accounts),
    partnerPay: Object.assign(partnerPay, partnerPay),
    investors: Object.assign(investors, investors),
    users: Object.assign(users, users),
    institutions: Object.assign(institutions, institutions),
    businesses: Object.assign(businesses, businesses),
    auditors: Object.assign(auditors, auditors),
    dashboard: Object.assign(dashboard, dashboard),
    staff: Object.assign(staff, staff),
    events: Object.assign(events, events),
    reconciliation: Object.assign(reconciliation, reconciliation),
    messaging: Object.assign(messaging, messaging),
    ledger: Object.assign(ledger, ledger),
    exceptions: Object.assign(exceptions, exceptions),
    secondary: Object.assign(secondary, secondary),
    platform: Object.assign(platform, platform),
    legalTexts: Object.assign(legalTexts, legalTexts),
    primaryMarket: Object.assign(primaryMarket, primaryMarket),
    marketBalance: Object.assign(marketBalance, marketBalance),
    payments: Object.assign(payments, payments),
    repayments: Object.assign(repayments, repayments),
    arrears: Object.assign(arrears, arrears),
    coverage: Object.assign(coverage, coverage),
    accessRequests: Object.assign(accessRequests, accessRequests),
    complaints: Object.assign(complaints, complaints),
    systemHealth: Object.assign(systemHealth, systemHealth),
    mapPerks: Object.assign(mapPerks, mapPerks),
    raiseFlow: Object.assign(raiseFlow, raiseFlow),
    sandboxMeasures: Object.assign(sandboxMeasures, sandboxMeasures),
    personalData: Object.assign(personalData, personalData),
    roleApplications: Object.assign(roleApplications, roleApplications),
    investorVerifications: Object.assign(investorVerifications, investorVerifications),
    stagingMailTesters: Object.assign(stagingMailTesters, stagingMailTesters),
    changes: Object.assign(changes, changes),
}

export default staffNamespace