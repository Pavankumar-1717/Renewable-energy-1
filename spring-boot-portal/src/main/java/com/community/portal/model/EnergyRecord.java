package com.community.portal.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "energy_consumption_records")
public class EnergyRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "billing_month", nullable = false, length = 20)
    private String billingMonth;

    @Column(name = "units_kwh", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitsKwh;

    @Column(name = "rate_per_unit", nullable = false, precision = 10, scale = 2)
    private BigDecimal ratePerUnit;

    @Column(name = "monthly_expense", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyExpense;

    @Column(name = "estimated_solar_savings", nullable = false, precision = 12, scale = 2)
    private BigDecimal estimatedSolarSavings;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getBillingMonth() { return billingMonth; }
    public void setBillingMonth(String billingMonth) { this.billingMonth = billingMonth; }
    public BigDecimal getUnitsKwh() { return unitsKwh; }
    public void setUnitsKwh(BigDecimal unitsKwh) { this.unitsKwh = unitsKwh; }
    public BigDecimal getRatePerUnit() { return ratePerUnit; }
    public void setRatePerUnit(BigDecimal ratePerUnit) { this.ratePerUnit = ratePerUnit; }
    public BigDecimal getMonthlyExpense() { return monthlyExpense; }
    public void setMonthlyExpense(BigDecimal monthlyExpense) { this.monthlyExpense = monthlyExpense; }
    public BigDecimal getEstimatedSolarSavings() { return estimatedSolarSavings; }
    public void setEstimatedSolarSavings(BigDecimal estimatedSolarSavings) { this.estimatedSolarSavings = estimatedSolarSavings; }
    public Instant getCreatedAt() { return createdAt; }
}
